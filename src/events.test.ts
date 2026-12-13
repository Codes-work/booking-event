import { registerAndLogin } from "./testHelpers.js";
import { createApp } from "./app.js";
import { createDb } from "./db.js";
import  request  from "supertest";

const validEvent = {
    code: 'EVT001',
    name: 'Tech Conference',
    venue: 'Kochi',
    category: 'Technology',
    date_time: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
    price: 500,
    seats_available: 100
};
test('should return 201 when admin creates a valid event',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);
    const adminToken = await registerAndLogin(app, db, { email: 'admin@example.com', role: 'admin' });

    const res = await request(app)
        .post('/api/events')
        .set('Authorization',`Bearer ${adminToken}`)
        .send(validEvent);
    const savedEvent = db.prepare('SELECT * FROM events WHERE code = ?').get(validEvent.code) as any
    expect(res.status).toBe(201)
    expect(res.body.message).toBe("event created")
    expect(savedEvent).toBeDefined();
    expect(savedEvent).toMatchObject(validEvent);
})
test('should return 409 when creating same event twice',async()=>{
    const db = createDb(':memory:');
    const app = createApp(db);
    const adminToken = await registerAndLogin(app, db, { email: 'admin@example.com', role: 'admin' });

    const firstRes = await request(app)
        .post('/api/events')
        .set('Authorization',`Bearer ${adminToken}`)
        .send(validEvent)
    
    expect(firstRes.status).toBe(201)
    expect(firstRes.body.message).toBe("event created")

    const res = await request(app)
        .post('/api/events')
        .set('Authorization',`Bearer ${adminToken}`)
        .send(validEvent)
    
    expect(res.status).toBe(409)
    expect(res.body.error).toBe("event code already exists");
})

test.each([
    ['blank name','name',''],
    ['null name','name',null],
    ['undefined name','name',undefined],
    ['price is negative','price',-100],
    ['price is not a number','price',"abc"],
    ['seats_available is not a whole number','seats_available',2.5],
    ['seats_available is negative','seats_available',-2],
    ['date_time not a valid date','date_time',12234],
    ['code missing','code',''],
    ['code is null','code',null],
    ['code is undefined','code',undefined],
    ['venue is null','venue',null],
    ['venue is undefinded','venue',undefined],
    ['category is null','category',null],
    ['category is undefined','category',undefined],
])
('should return 400 when %s',async(_label,field,value)=>{
    const db = createDb(':memory:');
    const app = createApp(db);

    const adminToken = await registerAndLogin(app, db, {
        email: 'admin@example.com',
        role: 'admin'
    });
    const event = {
        ...validEvent,
        [field]:value
    }
    const res = await request(app)
    .post('/api/events')
    .set("Authorization",`Bearer ${adminToken}`)
    .send(event);

    expect(res.status).toBe(400)
    expect(res.body.error).toBe("invalid data")

})