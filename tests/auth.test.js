const request = require('supertest');
const app = require("../app")
const db = require("../config/db_sqlite3")
const crypto = require("crypto")

describe("TEST API FOR AUTH", () => {
    let accessToken = "";
    const username = "nv" + String(crypto.randomInt(1, 1000))
    it("1. test api dang ky user ( truong hop day du thong tin )", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({          
                "username": username,
                "password": "123456",
                "full_name": "tran van a",
                "role": "admin"
            })
        expect(response.statusCode).toEqual(201)
        expect(response.body.success).toBe(true)

        // kiem tra trong db da co user chua
        const checkUserDB = () => {
            return new Promise((resolve, reject) => {
                db.get(`select * from employees where account = ?`, [username], (err, row) => {
                     if (err) {
                        reject(err)
                    } else {
                        resolve(row);
                    }
                })
               
            })
        }

        const dbUser = await checkUserDB();
        expect(dbUser).toBeDefined();
        expect(dbUser.account).toEqual(username)

    })

    it("2. test api dang ky user (truong hop day du nhung bi trung username)", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({          
                "username": username,
                "password": "123456",
                "full_name": "tran van a",
                "role": "admin"
            })
        expect(response.statusCode).toEqual(400)
        expect(response.body.success).toBe(false)
    })

    it("3. test api dang ky user ( truong hop khong day du thong tin )", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send({
                "username": "nv01",
            })
        expect(response.statusCode).toEqual(400)
        expect(response.body.success).toBe(false)
    })


    it("4. test api khi user dang nhap sai", async () =>{
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({
                username: "admin",
                password: "123456"
            });

        expect(response.statusCode).toEqual(400);
        expect(response.body.success).toBe(false);
    })

    it("5. test api khi user dang nhap dung", async () => {
        const reponse = await request(app)
            .post("/api/v1/auth/login")
            .send({
                "username": username,
                "password": "123456"
            })
        accessToken = reponse.headers["set-cookie"]
        expect(reponse.statusCode).toEqual(200)
        expect(reponse.body.success).toBe(true)
    })

    it("6. test api khi user dang nhap khong day du thong tin", async () => {
        const reponse = await request(app)
            .post("/api/v1/auth/login")
            .send({
                "username": username
            })
        expect(reponse.statusCode).toEqual(400)
        expect(reponse.body.success).toBe(false)
    })

    it("7. test api khi user doi mat khau ( truong hop day du thong tin va mat khau cu dung )", async () => {
        const reponse = await request(app)
            .post("/api/v1/auth/changepassword")
            .set("Cookie", accessToken)
            .send({
                "username": username,
                "passwordOld": "123456",
                "passwordNew": "20101998"
            })
     
        const reponseLogin = await request(app)
            .post("/api/v1/auth/login")
            .send({
                "username": username,
                "password": "20101998"
            })
        expect(reponse.statusCode).toEqual(200)
        expect(reponse.body.success).toBe(true)
        expect(reponseLogin.statusCode).toEqual(200)
        expect(reponseLogin.body.success).toBe(true)
    })

    it("8. test api khi user doi mat khau ( truong khong day du thong tin )", async () => {
        const reponse = await request(app)
            .post("/api/v1/auth/changepassword")
            .set("Cookie", accessToken)
            .send({
                "username": username,
            })
    
        expect(reponse.statusCode).toEqual(400)
        expect(reponse.body.success).toBe(false)
    })


    it("9. test api khi user doi mat khau ( truong khong day du thong tin, nhung sai mat khau cu )", async () => {
        const reponse = await request(app)
            .post("/api/v1/auth/changepassword")
            .set("Cookie", accessToken)
            .send({
                "username": username,
                "passwordOld": "1234567",
                "passwordNew": "20101998"
            })
    
        expect(reponse.statusCode).toEqual(400)
        expect(reponse.body.success).toBe(false)
    })
     it("10. test api khi user doi mat khau ( truong khong day du thong tin, nhung sai tai khoan )", async () => {
        const reponse = await request(app)
            .post("/api/v1/auth/changepassword")
            .set("Cookie", accessToken)
            .send({
                "username": "nvfkf",
                "passwordOld": "1234567",
                "passwordNew": "20101998"
            })
    
        expect(reponse.statusCode).toEqual(400)
        expect(reponse.body.success).toBe(false)
    })




   
})


