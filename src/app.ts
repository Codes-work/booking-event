import express from "express";
import { isNonBlankString,isValidEmail,isValidPassword,isValidEvent } from "./validators.js";
import type { Db } from "./db.js";
import bcrypt from "bcryptjs";
import { signToken } from "./token.js";
import { authenticate,requireAdmin } from "./middleware/auth.js";
import validateTicketCount from "./validateTicketCount.js";
export function createApp(db:Db){
    const app = express()
    app.use(express.json())
    app.post('/api/auth/register',(req,res)=>{
        const data = req.body || {}
        if(!isNonBlankString(data.name)){
            return res.status(400).json({error:"invalid name"})
        }
        if(!isValidEmail(data.email)){
            return res.status(400).json({error:"invalid email"})
        }
        if(!isValidPassword(data.password)){
            return res.status(400).json({error:"password should have minimum length of 6, capital and small letter, numbers and symbols"})
        }
        const name = data.name.trim()
        const hashed = bcrypt.hashSync(data.password,10)
        const email = data.email.trim()
        try{
            db.prepare(`INSERT INTO users (name,email,password_hash)
                    VALUES(?,?,?)`
            ).run(name,email,hashed);
            return res.status(201).json({message:"user registered successfully"})
        }catch(error:any){
            if(error.code === "SQLITE_CONSTRAINT_UNIQUE"){
                return res.status(409).json({error:"Email already registered"})
            }
            console.error(error);
            return res.status(500).json({error:"Something went wrong"})
        }
    })
    app.post('/api/auth/login',(req,res)=>{
        const data = req.body || {}
        if (!data.email || !data.password){
            const expectedError = data.email ? "password is required" :"email is required"
            return res.status(400).json({error:expectedError})
        }
        if (typeof(data.email) !== 'string' || typeof(data.password) !== 'string'){
            return res.status(400).json({error:"invalid data"})
        }
        const user = db.prepare(
        'SELECT * FROM users WHERE email = ?'
        ).get(data.email.trim()) as any;
        if(user === undefined || !bcrypt.compareSync(data.password,user.password_hash)){
            return res.status(401).json({error:"wrong credentials"})
        }
        return res.status(200).json({message:"login success",token:signToken({userId:user.id,role:user.role})})
    })
    app.post('/api/events',authenticate,requireAdmin,(req,res)=>{
        const data = req.body || {}
        if(!isValidEvent(data)){
            return res.status(400).json({error:"invalid data"})
        }
        const name = data.name.trim()
        const venue = data.venue.trim()
        const category = data.category.trim()
        const date = new Date(data.date_time).toISOString()
        const code = data.code.trim()
        try{
            db.prepare(`INSERT INTO events (code,name,venue,category,date_time,price,seats_available)
                    VALUES(?,?,?,?,?,?,?)`
            ).run(code,name,venue,category,date,data.price,data.seats_available);
            return res.status(201).json({message:"event created"})
        }catch(error:any){
            if(error.code === "SQLITE_CONSTRAINT_UNIQUE"){
                return res.status(409).json({error:"event code already exists"})
            }
            console.error(error);
            return res.status(500).json({error:"Something went wrong"})
        }

    })
    app.get('/api/events',authenticate,(req,res)=>{
        const events = db.prepare(`
        SELECT * FROM events
        WHERE date_time > ?
        ORDER BY date_time ASC
    `   ).all(new Date().toISOString());
        return res.status(200).json({events});
    })
    app.post('/api/events/:id/book',authenticate,(req,res)=>{
        const event = db.prepare(`
            SELECT * FROM events
            WHERE id=?`).get(req.params.id) as any;
        if(!event){
            return res.status(404).json({error:"event not found"})
        }
        if(new Date(event.date_time).getTime() < Date.now()){
            return res.status(400).json({error:"cannot book a past event"})
        }
        try{ 
            validateTicketCount(req.body.tickets, event.seats_available)

        }catch(error){
            return res.status(400).json({
                error: error instanceof Error ? error.message : 'invalid ticket count'
            });
        }
        try{
            const tickets = req.body.tickets
            const bookTicket = db.transaction(()=>{
                const result = db.prepare(`
                    UPDATE events
                    SET seats_available = seats_available - ?
                    WHERE id = ? AND seats_available >= ?`)
                    .run(tickets,event.id,tickets)
                const booking = db.prepare(`
                    INSERT INTO bookings
                    (event_id, user_id, tickets, total_price, booked_at)
                    VALUES (?, ?, ?, ?, ?)
                `).run(
                    event.id,
                    req.user!.userId,
                    tickets,
                    event.price * tickets,
                    new Date().toISOString()
                );
                return booking.lastInsertRowid;
            }); 
            const bookingId = bookTicket()
            return res.status(201).json({
                message: "Booking successful",
                bookingId
            });
        }catch(error){
            console.error(error);
            return res.status(500).json({error: "Something went wrong"});
        }
    })
    return app
}