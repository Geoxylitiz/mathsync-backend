import Progress from '../../models/lessons/progress.model.js';
import Classroom from '../../models/classroom.model.js';
//let count = 0;
// for students on mobile
export const createOrUpdateProgress = async (req, res) => {
    try {
        let { lessonId } = req.params;
        let { clicks, scrollDepth, completed, completedAt, timeSpent, timestamp } = req.body;
        let userId = req.user.id;

        // Validation
        if (scrollDepth < 0 || scrollDepth > 100) {
            return res.status(400).json({ message: 'Invalid scrollDepth' });
        }
        if (timeSpent < 0) {
            return res.status(400).json({ message: 'Invalid timeSpent' });
        }

        // Auto-complete at 100% scroll
        if (scrollDepth === 100) completed = true;

        // Use findOneAndUpdate with upsert for atomic operation
        const updateData = {
            $max: { scrollDepth: scrollDepth || 0 }, // Keep highest scroll depth
            $inc: { timeSpent: timeSpent || 0 }, // Accumulate time spent
            $set: { 
                lastAccessed: new Date(),
            }
        };

        // Only update clicks if provided
        if (clicks !== undefined) {
            updateData.$set.clicks = clicks;
        }

        // Handle completion
        if (completed) {
            updateData.$set.completed = true;
            updateData.$setOnInsert = { completedAt: completedAt || new Date() };
        }

        // Reject stale updates (if client sends timestamp)
        const filter = { userId, lessonId };
        if (timestamp) {
            filter.lastAccessed = { $lt: new Date(timestamp) }; // Only update if older
        }

        const progress = await Progress.findOneAndUpdate(
            filter,
            updateData,
            { 
                new: true, 
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json(progress);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};


// UPLOAD IN BATCHES COMING FROM MY QUEUE
export const batchUpdateProgress = async (req, res) => {
    try {
        let { updates } = req.body;
        let userId = req.user.id;

        // Validate batch size
        if (!Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({ message: 'Updates array required' });
        }
        if (updates.length > 50) {
            return res.status(400).json({ message: 'Maximum 50 updates per batch' });
        }

        // Deduplicate and merge updates for same lessonId
        const mergedUpdates = new Map();
        
        updates.forEach(update => {
            const { lessonId, scrollDepth, timeSpent, clicks, completed, timestamp } = update;
            
            // Skip invalid updates
            if (!lessonId || scrollDepth < 0 || scrollDepth > 100 || timeSpent < 0) {
                return;
            }

            const key = lessonId.toString();
            
            if (mergedUpdates.has(key)) {
                // Merge with existing update
                const existing = mergedUpdates.get(key);
                existing.scrollDepth = Math.max(existing.scrollDepth, scrollDepth || 0);
                existing.timeSpent += (timeSpent || 0);
                existing.clicks = clicks !== undefined ? clicks : existing.clicks;
                existing.completed = existing.completed || completed || scrollDepth === 100;
                existing.timestamp = timestamp || existing.timestamp;
            } else {
                // Add new entry
                mergedUpdates.set(key, {
                    lessonId,
                    scrollDepth: scrollDepth || 0,
                    timeSpent: timeSpent || 0,
                    clicks,
                    completed: completed || scrollDepth === 100,
                    timestamp
                });
            }
        });

        // Convert to bulk operations
        const bulkOps = Array.from(mergedUpdates.values()).map(update => {
            const { lessonId, scrollDepth, timeSpent, clicks, completed, timestamp } = update;

            const filter = { userId, lessonId };
            if (timestamp) {
                filter.lastAccessed = { $lt: new Date(timestamp) };
            }

            const updateData = {
                $max: { scrollDepth },
                $inc: { timeSpent },
                $set: { lastAccessed: new Date() }
            };

            if (clicks !== undefined) {
                updateData.$set.clicks = clicks;
            }

            if (completed) {
                updateData.$set.completed = true;
                updateData.$setOnInsert = { completedAt: new Date() };
            }

            return {
                updateOne: {
                    filter,
                    update: updateData,
                    upsert: true
                }
            };
        });

        if (bulkOps.length === 0) {
            return res.status(400).json({ message: 'No valid updates' });
        }

        // Execute bulk operation
        const result = await Progress.bulkWrite(bulkOps, { ordered: false });

        res.status(200).json({
            success: true,
            processed: bulkOps.length,
            modified: result.modifiedCount,
            upserted: result.upsertedCount
        });
    } catch (error) {
        console.log("batch update", error.message);
        res.status(500).json({ message: error.message });
    }
};




// for teacher
export const getProgress = async (req, res) => {
    try{    
        const { userId, lessonId } = req.params;
        const progress = await Progress.findOne({ userId, lessonId });

        return res.status(200).json({ progress, success: true})
    }catch(error){
        res.status(500).json({ message: 'Server error', error });
    }
}



//per individual
export const getAllStudentProgress = async (req, res) => {
    try {
        const { classId, userId } = req.params;
        const classroom = await Classroom.findById(classId).select('lessons').populate('lessons', 'title');
        
        if (!classroom) {
            return res.status(404).json({ message: 'Classroom not found' });
        }

        const progress = await Progress.find({ 
            userId: userId,  
            lessonId: { $in: classroom.lessons }
        });

        return res.status(200).json({ progress, lessons: classroom.lessons, success: true });

    } catch (err) {
        return res.status(500).json({ message: 'Server error', error: err });
    }
}




export default {
    createOrUpdateProgress,
    getProgress,
    getAllStudentProgress,
    batchUpdateProgress
}