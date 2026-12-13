import  request  from "supertest";
import { createApp } from "./app.js";
import { createDb} from "./db.js";
import bcrypt from "bcryptjs";

test('should register a user with valid details and return 201',async()=>{
    const res = await request(createApp(createDb(':memory:'))).post('/api/auth/register').send({
    "name":"tester",
    "email":"test@gmail.com",
    "password":"Aabcd1234!@#$"
    });
    expect(res.status).toBe(201);
})
test.each([
  ['simple address', 'test@gmail.com'],
  ['multi-label domain', 'user@mail.example.co.in'],
])('should return 201 when email is %s', async (label, goodEmail) => {
  const res = await request(createApp(createDb(':memory:'))).post('/api/auth/register').send({
    "name":"tester",
    "email":goodEmail,
    "password":"Aabcd1234!@#$"        
    });
    expect(res.status).toBe(201);
});
test.each([
    ['empty string', ''],
    ['null', null],
    ['a number', 12345],
    ['undefined', undefined],
    ['whitespace only', '   '],
    ['only @', '@'],
    ['missing domain', 'something@'],
    ['missing username', '@something'],
    ['missing @', 'something.something'],
    ['missing dot in domain', 'something@something'],
    ['consecutive dots in domain', 'a@b..com'],
])
('should return 400 when email is %s', async(_label, badEmail)=>{
    const res = await request(createApp(createDb(':memory:'))).post('/api/auth/register').send({
    "name":"tester",
    "email":badEmail,
    "password":"Aabcd1234!@#$"        
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("invalid email");
})
test.each([
    ['is valid','aA1@xy'],
])
('should return 201 when password',async(_label,goodPassword)=>{
    const res = await request(createApp(createDb(':memory:'))).post('/api/auth/register').send({
    "name":"tester",
    "email":'test@gmail.com',
    "password":goodPassword,        
    });
    expect(res.status).toBe(201);
})
test.each([
    ['has no capital letter','abc12@'],
    ['is too short','aA1@'],
    ['is 5 characters long', 'aA1@x'],
    ['has no small letter','A12@#$'],
    ['has no symbols','abAB12'],
    ['has no numbers','abAB!@'],
    ['is null',null],
    ['is empty string',''],
    ['is undefined',undefined],
    ['is a number, not a string',1234],
    ['has no _','aA1_xy'],
])
('should return 400 when password %s',async(_label,badPassword)=>{
    const res = await request(createApp(createDb(':memory:'))).post('/api/auth/register').send({
    "name":"tester",
    "email":'test@gmail.com',
    "password":badPassword,        
    });
    expect(res.status).toBe(400)
    expect(res.body.error).toBe("password should have minimum length of 6, capital and small letter, numbers and symbols");
})

test('should return 409 when registering with same email twice',async()=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const user ={
        name:"test user",
        email:'test@gmail.com',
        password:"Ab12!@"
    }
    const firstRes = await request(app).post('/api/auth/register').send(user);
    expect(firstRes.status).toBe(201);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
    expect(res.body.error).toBe("Email already registered");
    db.close();
})
test('should not store password as plain text',async()=>{
    const db = createDb(':memory:')
    const app = createApp(db)
    const user ={
        name:"test user",
        email:'test@gmail.com',
        password:"Ab12!@"}
    const firstRes = await request(app).post('/api/auth/register').send(user);
    expect(firstRes.status).toBe(201);
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get('test@gmail.com') as any;
    expect(row).toBeDefined();
    expect(bcrypt.compareSync(user.password,row.password_hash)).toBe(true);
})
test.each([
    ['empty string', ''],
    ['null', null],
    ['a number', 12345],
    ['undefined', undefined],
    ['whitespace only', '   '],
])
('should return 400 when name is %s',async(_label,badName)=>{
    const res = await request(createApp(createDb(':memory:'))).post('/api/auth/register').send({
        name:badName,
        email:'test@gmail.com',
        password:"Ab12!@",
    });
    expect(res.status).toBe(400)
    expect(res.body.error).toBe("invalid name");
})