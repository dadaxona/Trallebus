const { Op } = require('sequelize')
const { Bus, Driver, Transtion} = require('../../models')
const Help = require('./Helper/Help')
// const { syncPortForwarding } = require('../../main')
class TranstionController
{
    static async getPassenger(req, res) {
        try {
            const { id, from, to } = req.query;
            const fromDate = new Date(from + 'T00:00:00+05:00');
            const toDate   = new Date(to   + 'T23:59:59+05:00');
            const items = await Transtion.findAll({
                where: {
                    busId: Number(id),
                    datatime: {
                        [Op.between]: [fromDate, toDate]
                    }
                },
                include: [
                    {
                        model: Driver
                    }
                ]
            });            
            return res.json({ statusCode: 200, items });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ statusCode: 500 });
        }
    }

    static async get (req, res) {
        try {
            const items = await Transtion.findAll({
                where: {busId: Number(req.query.id)},
                include: [
                    {
                        model: Driver,
                    },
                    {
                        model: Bus
                    }
                ]
            })
            return res.json({ statusCode: 200, items })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async count (req) {
        const {ip, count} = req.body;
        try {
            const tim = 79200;
            const { today, times } = Help.datatime()
            const [o, m, s] = times.split(':').map(Number)
            const realTime = (o * 3600) + (m * 60);
            const findOneData = await Bus.findOne({ where: { ip } });
            if (findOneData) {
                const trans = await Transtion.findOne({ 
                    where: { 
                        busId: findOneData.id,
                        datatime: {
                            [Op.gte]: new Date(`${today} 00:00:00`),
                            [Op.lt]: new Date(`${today} 23:59:59`)
                        }
                }})
                if (realTime < tim) {
                    if (trans) {
                        if (Number(count) > 30) {
                            trans.pasanger_count = Number(count);
                            trans.driverId = findOneData.driverId;
                            await trans.save();
                        }
                    } else {
                        await Transtion.create({
                            busId: findOneData.id,
                            pasanger_count: Number(count),
                            driverId: findOneData.driverId,
                            datatime: today
                        })
                    }
                }
            }
            // return res.json({ statusCode: 200 })
        } catch (error) {
            console.log(error);
            // await syncPortForwarding(`http://${ip}`)
        }
    }

    static async create (req, res) {
        try {
            await Transtion.create({...req.body})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async update (req, res) {
        try {
            await Transtion.update({...req.body}, {where: {id: req.params.id}})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async delete (req, res) {
        try {
            await Transtion.destroy({where: {id: req.params.id}})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }
}

module.exports = TranstionController;