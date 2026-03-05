const { Op } = require('sequelize')
const { exec } = require('child_process');
const path = require('path');
const { Bus, Driver, Transtion} = require('../../models')
class BusController
{
    static async reset(req, res) {
        try {
            const mainPath = path.join(__dirname, '../../main.js');
            exec(`node "${mainPath}"`, (error, stdout, stderr) => {
                return res.json({ message: 'main.js ishga tushdi' });
            });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    static async get(req, res) {
        try {
            const now = new Date();
            const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Tashkent',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
            }).formatToParts(now);

            const year  = parts.find(p => p.type === 'year').value;
            const month = parts.find(p => p.type === 'month').value;
            const day   = parts.find(p => p.type === 'day').value;

            const today = `${year}-${month}-${day}`;
            const fromDate = new Date(`${today}T00:00:00+05:00`);
            const toDate   = new Date(`${today}T23:59:59.999+05:00`);

            const items = await Bus.findAll({
                include: [
                    {
                        model: Driver
                    },
                    {
                    model: Transtion,
                        where: {
                            datatime: {
                                [Op.between]: [fromDate, toDate]
                            }
                        },
                        required: false
                    }
                ]
            });
            return res.json({ statusCode: 200, items });
        } catch (error) {
            return res.json({ statusCode: 404, error: error.message });
        }
    }


    static async create (req, res) {
        try {
            await Bus.create({...req.body})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async update (req, res) {
        try {
            await Bus.update({...req.body}, {where: {id: req.params.id}})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async delete (req, res) {
        try {
            await Bus.destroy({where: {id: req.params.id}})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }
}

module.exports = BusController;