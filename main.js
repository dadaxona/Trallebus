const axios = require('axios');
const dataIp = [
    { fromPort: '8081', ip_address: '192.168.199.201', toPort: '80' },
    { fromPort: '554', ip_address: '192.168.199.201', toPort: '554' },
    { fromPort: '8000', ip_address: '192.168.199.201', toPort: '8000' },

    { fromPort: '8082', ip_address: '192.168.199.202', toPort: '80' },
    { fromPort: '5542', ip_address: '192.168.199.202', toPort: '554' },
    { fromPort: '8002', ip_address: '192.168.199.202', toPort: '8000' },

    { fromPort: '8083', ip_address: '192.168.199.203', toPort: '80' },
    { fromPort: '5543', ip_address: '192.168.199.203', toPort: '554' },
    { fromPort: '8003', ip_address: '192.168.199.203', toPort: '8000' },
];
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const generateAuthKey = (user, pass) => {
    const rawStr = `${user}\n${pass}`;
    return Buffer.from(rawStr).toString('base64');
}
const syncPortForwarding = async (BASE_URL) => {
    const ROUTER_USER = 'admin'; 
    const ROUTER_PASS = 'admin';
    try {
        console.log("🚀 Jarayon boshlandi...");
        const authKey = generateAuthKey(ROUTER_USER, ROUTER_PASS);
        const loginRes = await axios.post(`${BASE_URL}/goform/goform_set_cmd_process`, 
            `isTest=false&goformId=LOGIN&password=${encodeURIComponent(authKey)}`, 
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );
        const cookie = loginRes.headers['set-cookie'] ? loginRes.headers['set-cookie'][0] : null;
        if (!cookie) throw new Error("Sessiya olinmadi. Parol xato bo'lishi mumkin.");
        console.log("✅ Login muvaffaqiyatli.");
        const cmdParams = 'PortMapEnable,PortMapRules_0,PortMapRules_1,PortMapRules_2,PortMapRules_3,PortMapRules_4,PortMapRules_5,PortMapRules_6,PortMapRules_7,PortMapRules_8,PortMapRules_9';
        const statusRes = await axios.get(`${BASE_URL}/goform/goform_get_cmd_process`, {
            params: { isTest: 'false', cmd: cmdParams, multi_data: '1', _: Date.now() },
            headers: { 'Cookie': cookie }
        });
        let idsToDelete = [];
        for (let i = 0; i <= 9; i++) {
            if (statusRes.data[`PortMapRules_${i}`]) idsToDelete.push(i);
        }
        if (idsToDelete.length > 0) {
            const deleteStr = idsToDelete.join(';') + ';';
            console.log(`🧹 Tozalanmoqda: Slotlar ${deleteStr}`);
            await axios.post(`${BASE_URL}/goform/goform_set_cmd_process`, 
                `isTest=false&goformId=DEL_PORT_MAP&delete_id=${deleteStr}`,
                { headers: { 'Cookie': cookie, 'Content-Type': 'application/x-www-form-urlencoded' } }
            );
            await sleep(2000);
        }
        console.log("🛠 Yangi qoidalar o'rnatilmoqda...");
        for (const element of dataIp) {
            const payload = new URLSearchParams({
                isTest: 'false',
                goformId: 'ADD_PORT_MAP',
                portMapEnabled: '1',
                fromPort: element.fromPort,
                ip_address: element.ip_address,
                toPort: element.toPort,
                protocol: 'TCP&UDP',
                comment: 'AutoSync'
            });
            
            const finalRes = await axios.post(`${BASE_URL}/goform/goform_set_cmd_process`, 
                payload.toString(),
                { 
                    headers: { 
                        'Cookie': cookie, 
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Referer': `${BASE_URL}/index.html`
                    } 
                }
            );
            if (finalRes.data.result === "success" || finalRes.data.result === "0") {
                console.log(`✨ OK: ${element.fromPort} -> ${element.toPort} (IP: ${element.ip_address})`);
            } else {
                console.log(`❌ Xato (${element.fromPort}):`, finalRes.data);
            }
            await sleep(1500);
        }
        console.log("🏁 Barcha ishlar yakunlandi!");
    } catch (error) {
        console.log(`${BASE_URL}/goform/goform_set_cmd_process`);
        console.error("💥 Xatolik:", error.message);
    }
}

// module.exports = {syncPortForwarding}
syncPortForwarding('http://176.96.254.108')
syncPortForwarding('http://46.8.73.94')
syncPortForwarding('http://176.96.254.215')
syncPortForwarding('http://176.96.254.91')
syncPortForwarding('http://176.96.254.93')
syncPortForwarding('http://176.96.254.204')


// 700100360    10.227.207.97 //
// 700110113    10.227.207.98 //
// 700120113    10.227.207.99 //
// 700130112    10.227.207.100 //
// 700140113    10.227.207.101 //
// 700150112    10.227.207.102 //
// 700160115    10.227.207.103 //
// 700170113    10.227.207.104 //
// 700180112    10.227.207.105 //
// 700190113    10.227.207.106 //