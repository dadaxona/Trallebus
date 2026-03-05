const { Bus, Driver, Transtion} = require('../../models')
const axios = require('axios');
const https = require('https');
const path = require('path');
const fs = require('fs');
const FormData = require('form-data');
const { getAndProcess } = require('./Helper/Help');
const TranstionController  = require('./TranstionController');
const agent = new https.Agent({ rejectUnauthorized: false });
const DB_FILE = path.join(__dirname, '../../db.json');
class ApiController
{
    static async get (req, res) {
        return res.sendFile(path.join(__dirname, '../../public/index.html'));
    }

    static async post () {
        const ports = ["8081", "8082", "8083"]
        try {
            const data = await Bus.findAll();
            for (let i = 0; i < data.length; i++) {
                const element = data[i];
                if (element.ip) {
                    let count = 0;
                    for (let p = 0; p < ports.length; p++) {
                        const {enterCount, status} = await getAndProcess(`${element.ip}:${ports[p]}`)
                        if (status === 200) {
                            count += Number(enterCount)
                        }
                    }
                    await TranstionController.count({
                        body: {
                            ip: element.ip,
                            count: count
                        }
                    })
                }
            }
        } catch (error) {
            console.log(error, 'bedda');
        }      
    }

    static async dashboard (req, res) {
        return res.sendFile(path.join(__dirname, '../../public/dashboard.html'));
    }

    static async gps (req, res) {
        const { name, lat, lon } = req.body;
        let db = JSON.parse(fs.readFileSync(DB_FILE));
        if (db[name]) {
            db[name].latitude = lat;
            db[name].longitude = lon;
            db[name].lastSeen = new Date().toLocaleString('uz-UZ');
            fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
            return res.json({ success: true });
        } else {
            res.status(404).json({ success: false, message: "Avtobus topilmadi" });
        }
    }

    static async sendMp3(req, res) {
        try {
            const musicPath = path.join(__dirname, '../../music/m1.mp3');
            if (!fs.existsSync(musicPath)) {
                return res.status(404).json({ message: 'MP3 fayl topilmadi' });
            }
            const form = new FormData();
            form.append('audio', fs.createReadStream(musicPath));
            const response = await axios.post(
                'http://192.168.1.34:3000/play',
                form,
                {
                    headers: {
                        ...form.getHeaders(),
                    },
                    maxBodyLength: Infinity,
                    maxContentLength: Infinity,
                }
            );
            return res.json({
                message: 'MP3 muvaffaqiyatli yuborildi',
                apiResponse: response.data
            });
        } catch (error) {
            console.error(error.message);
            return res.status(500).json({ error: 'Xatolik yuz berdi' });
        }
    }

    static async login (req, res) {
        const urlLogin = 'https://idgps.uz/oauth/authorize.html?wialon_sdk_url=https%3A%2F%2Fidgps.uz';
        const { username, password } = req.body;
        try {
            const data = new URLSearchParams({
                response_type: 'token',
                wialon_sdk_url: 'https://idgps.uz',
                success_uri: '', 
                login_uri: 'https://idgps.uz/login.html',
                client_id: 'MyMonitoring',
                redirect_uri: 'https://idgps.uz/login.html',
                access_type: '-1',
                activation_time: '0',
                duration: '0',
                flags: '6',
                sign: 'Uc6W9cB3TMKqZAjDD2Lhy8O8nGKNwhGBJf8hnRgvyS8=',
                login: username,
                passw: password
            });

            const response = await axios.post(urlLogin, data.toString(), {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
                    'Origin': 'https://idgps.uz',
                    'Referer': 'https://idgps.uz/login.html'
                },
                httpsAgent: agent,
                maxRedirects: 0,
                validateStatus: (status) => status >= 200 && status < 400
            });
            return res.json({statusCode: 200, items: response.headers})
        } catch (error) {
            console.error("Xatolik:", error.message);
            return res.json({statusCode: 404, error: error.message})
        }
    }

    static async get_sid (req, res) {
        try {
            const userToken = req.query.token;
            const baseUrl = "https://idgps.uz/wialon/ajax.html";

            const loginResponse = await axios.get(baseUrl, {
                params: {
                    svc: "token/login",
                    params: JSON.stringify({ token: userToken })
                },
                httpsAgent: agent
            });
            const sid = loginResponse.data.eid;
            if (sid) {
                return res.json({statusCode: 200, sid: sid })
            } else {
                return res.json({ statusCode: 404 });
            }
        } catch (error) {
            console.error("Xatolik:", error.message);
            return res.json({ statusCode: 404, error: error.message });
        }
    }

    static async get_units(req, res) {
        try {
            const baseUrl = "https://idgps.uz/wialon/ajax.html";
            const sid = req.query.sid;
            if (!sid) {
                return res.json({ statusCode: 404, error: error.message });
            }
            const response = await axios.get(baseUrl, {
                params: {
                    svc: "core/search_items",
                    params: JSON.stringify({
                        spec: {
                            itemsType: "avl_unit",
                            propName: "sys_name",
                            propValueMask: "*",
                            sortType: "sys_name"
                        },
                        force: 1,
                        flags: 1025,
                        from: 0,
                        to: 0
                    }),
                    sid: sid
                },
                httpsAgent: agent
            });
            if (response.data.error) {
                return res.status(400).json({ success: false, error: response.data.error });
            }            
            const units = response.data.items.map(item => ({
                id: item.id,
                name: item.nm,
                lat: item.pos ? item.pos.y : null,
                lon: item.pos ? item.pos.x : null,
                speed: item.pos ? item.pos.s : 0,
                last_update: item.lmt
            }));
            return res.json({
                statusCode: 200,
                total: units.length,
                items: units
            });
        } catch (error) {
            console.error("Xatolik:", error.message);
            return res.json({ statusCode: 404, error: error.message });
        }
    }

    static async get_all_buses2(req, res) {
        try {
            let db = JSON.parse(fs.readFileSync(DB_FILE));            
            return res.json({
                statusCode: 200, 
                items: db 
            });
        } catch (error) {
            console.error("Xatolik yuz berdi:", error.message);
            return res.json({
                statusCode: 500,
                message: "Ma'lumotni olib bo'lmadi"
            });
        }
    }

    static async get_all_buses(req, res) {
        const urlPath = "https://gpsid.idgroup.uz/get-all-buses";
        try {
            const response = await axios.get(urlPath, { httpsAgent: agent });
            const busData = response.data; 
            return res.json({
                statusCode: 200, 
                items: busData 
            });
        } catch (error) {
            console.error("Xatolik yuz berdi:", error.message);
            return res.json({
                statusCode: 500,
                message: "Ma'lumotni olib bo'lmadi"
            });
        }
    }
}
module.exports = ApiController;