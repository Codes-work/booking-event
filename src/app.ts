import express from "express";

export function createApp(){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        const data = req.body || {}
        if(data.email === undefined){
            return res.status(400).json({error:"missing email data"})
        }
        res.status(201).send()
    })
    return app
}