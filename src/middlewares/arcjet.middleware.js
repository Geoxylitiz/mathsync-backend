import aj from '../config/arcjet.js';


export const arcjetMiddleware = async (req, res, next) => {
 try{
    const decision = await aj.protect(req, { requested: 1 });
    if(decision.isDenied()){
        if(decision.reason.isRateLimit()){
            res.status(429).json({ error: 'Rate limit exceeded. Please try again later.'});
        }
        if(decision.reason.isBot()){
            res.status(403).json({ error: 'Access denied for bots.'});
        }

        return res.status(403).json({ error: 'Access denied.' });
    }


    next();
 }
 catch(error){
    console.log('Arcjet middleware error:', error);
    next(error);
 }
}

export default arcjetMiddleware;