const axios = require('axios');
const https = require('https');
const xml2js = require('xml2js');
// const { syncPortForwarding } = require('../../../main');
const agent = new https.Agent({ rejectUnauthorized: false });
class Help
{
    static datatime () {
        const todayData = new Date();
        const formatter = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Tashkent",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        });
        const today = formatter.format(todayData);
        const times = todayData.toLocaleTimeString("uz-UZ", {
            timeZone: "Asia/Tashkent",
            hour12: false
        });
        return { today, times };
    }
    static async getAndProcess(ip) {        
        const USER = "admin";
        const PASS = "A112233a@";
        try {
            const URL = `http://${ip}/GetPassLineCountStatistics`;
            const auth = Buffer.from(`${USER}:${PASS}`).toString('base64');
            const response = await axios.get(URL, {
                httpsAgent: agent,
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                timeout: 5000
            });
            const cleanXml = response.data.replace(/xmlns="[^"]*"/, "");
            const result = await xml2js.parseStringPromise(cleanXml, { 
                explicitArray: false, 
                ignoreAttrs: true 
            });
            if (result.config && result.config.entranceCount) {
                const enterCount = result.config.entranceCount.person || 0;                
                return {enterCount, status: 200};
            } else {
                let enterCount = ''
                return {enterCount, status: 404};
            }
        } catch (error) {
            let enterCount = ''
            console.log(error.message, "beda22222");
            // await syncPortForwarding(`http://${ip}`)
            return {enterCount, status: 404};
        }
    }
}
module.exports = Help;