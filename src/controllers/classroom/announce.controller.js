import Announcement from "../../models/announcement.model.js";
import Classroom from "../../models/classroom.model.js"
import uploadToCloudinary from "../../helper/cloudinaryHelper.js";
//import fs from "fs";

export const createAnnouncement = async (req, res, next) => {
     try{

        const { classId } = req.params;
        const { content } = req.body;
        const files = req.files; 
        if (!classId || !content) {
            return res.status(400).send({ message: "Invalid class ID or content" });
        }
        

        const allAttachments = [];

        if (files && files.length > 0) {
            // Upload each file to Cloudinary in parallel
            const uploadPromises = files.map(file => uploadToCloudinary(file));
            const uploadedFiles = await Promise.all(uploadPromises);

            // Collect the results
            uploadedFiles.forEach(result => {
                if (result && result.url && result.publicId) {
                    allAttachments.push({
                        url: result.url,
                        publicId: result.publicId
                    });
                }
            });
            
            //for(const file of files) { fs.unlinkSync(file.path) }
             
        }

        

        const announcement = await Announcement.create({
            content: content,
            classroom: classId,
            teacher: req.user._id,
            attachments: allAttachments
        });

        res.status(201).json({success :true, announcement });

    }
    catch(err){
        next(err)
    }
}


// get all announcement per classroom
export const getAnnouncement = async (req, res, next) => {
    try{
        const {classId} = req.params

        if (!classId ) {
      return res.status(400).send({ message: "Invalid class ID" });
        }

        const userid = req.user._id;

        const classroom = await Classroom.exists({ _id: classId, $or: [{ teacherId: userid }, { students: userid }] });

        if(!classroom){
            return res.status(401).send({message: "Unauthorized You Are not in this classroom"});
        }
        
        const announce = await Announcement.find({ classroom: classId}).populate('teacher', 'username').sort({ createdAt: -1});

        if(!announce){
            res.status(401).send({success : false, message: "no announcement"});
        }
        
        res.status(200).send({success: true, data: announce});


    }catch(err){
         return res.status(500).json({success: false, err: err})
    }
}




export const editAnnouncement = async (req, res) => {
    try{
        const { announcementId } = req.params;
        const { content, keptAttachmentIds } = req.body;

        //array of files[]
         const files = req.files; 

         const newAnnouncement = await Announcement.findById(announcementId);
        if (!newAnnouncement) {
            return res.status(404).json({ success: false, message: "Announcement not found" });
        }

        const allAttachments = [];

        if (files && files.length > 0) {
            const uploadPromises = files.map(file => uploadToCloudinary(file));
            const uploadedFiles = await Promise.all(uploadPromises);

            uploadedFiles.forEach(result => {
                if (result && result.url && result.publicId) {
                    allAttachments.push({
                        url: result.url,
                        publicId: result.publicId
                    });
                }
            });

            // for(const file of files) {
            //     fs.unlinkSync(file.path); 
            // }

        }

        const attachmentsToKeep = newAnnouncement.attachments.filter(att =>
            keptAttachmentIds && keptAttachmentIds.includes(att._id)
        );

        newAnnouncement.attachments = [...attachmentsToKeep, ...allAttachments];

        newAnnouncement.content = content;

        await newAnnouncement.save();      

        res.status(201).json({success :true, announcement: newAnnouncement });
    }
    catch(err){
        return res.status(500).json({success: false, err: err})
    }
}

export const deleteAnnouncement = async (req, res) => {
    try{
        const { announcementId } = req.params;

        if(!announcementId) {
            return res.status(400).json({ success: false, message: "Invalid announcement ID" });
        }

        const announcement = await Announcement.findByIdAndDelete(announcementId);
        if (!announcement) {
            return res.status(404).json({ success: false, message: "Announcement not found" });
        }

        res.send({ success: true, message: "Announcement deleted successfully" });
    }
    catch(err){
        return res.status(500).json({success: false, err: err})
    }
}



export default {
    getAnnouncement,
    createAnnouncement,
    editAnnouncement,
    deleteAnnouncement
}