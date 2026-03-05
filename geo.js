const axios = require('axios');
const qs = require('qs');

const TOKEN = '93253f77f2292c43fb82e4c7cce5f440278472CC0561D57A265BA8006C38E882BE178909';
const UNIT_ID = 49245;
async function trackMachine() {
    try {
        const loginUrl = `http://idgps.uz/wialon/ajax.html?svc=token/login`;
        const loginRes = await axios.post(loginUrl, qs.stringify({ params: JSON.stringify({ token: TOKEN }) }));
        const sid = loginRes.data.eid;
        if (!sid) return console.error("Login xatosi");
        const RESOURCE_ID = loginRes.data.user.bact;        
        const geoUrl = 'http://idgps.uz/wialon/ajax.html?svc=core/search_item';
        const geoRes = await axios.post(geoUrl, qs.stringify({
            params: JSON.stringify({ id: RESOURCE_ID, flags: 12288 }),
            sid: sid
        }));
        const geofences = geoRes.data.item.zl;        
        const unitUrl = 'http://idgps.uz/wialon/ajax.html?svc=core/search_item';
        const unitRes = await axios.post(unitUrl, qs.stringify({
            params: JSON.stringify({ 
                id: UNIT_ID, 
                flags: 1 | 1024
            }),
            sid: sid
        }));
        const unit = unitRes.data.item;        
        if (!unit || !unit.pos) {
            console.log("Mashina koordinatalari topilmadi.");
            return;
        }
        const mLat = unit.pos.y;
        const mLon = unit.pos.x;
        const mTime = new Date(unit.pos.t * 1000).toLocaleString();
        console.log(`Mashina joylashuvi: Lat ${mLat}, Lon ${mLon} (Vaqt: ${mTime})`);
        let foundZone = null;
        for (let id in geofences) {
            const zone = geofences[id];
            const b = zone.b;
            const inLat = mLat >= b.min_y && mLat <= b.max_y;
            const inLon = mLon >= b.min_x && mLon <= b.max_x;
            if (inLat && inLon) {
                foundZone = zone;
                break;
            }
        }
        if (foundZone) {
            console.log("-----------------------------------------");
            console.log(`STATUS: Mashina [ ${foundZone.n} ] poligonida.`);
            console.log(`DATA:`, {
                zona: foundZone.n,
                manzil: foundZone.d,
                koordinata: { lat: mLat, lon: mLon },
                vaqt: mTime
            });
            console.log("-----------------------------------------");
        } else {
            console.log("Mashina hech qaysi poligon ichida emas.");
        }

    } catch (error) {
        console.error('Xatolik:', error.message);
    }
}
trackMachine()

setInterval(trackMachine, 5000);