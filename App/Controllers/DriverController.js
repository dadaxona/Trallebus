const { Bus, Driver, Transtion} = require('../../models')
class DriverController
{
    static async get (req, res) {
        try {
            const items = await Driver.findAll()
            return res.json({ statusCode: 200, items })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async create (req, res) {
        try {
            await Driver.create({...req.body})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async update (req, res) {
        try {
            await Driver.update({...req.body}, {where: {id: req.params.id}})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }

    static async delete (req, res) {
        try {
            await Driver.destroy({where: {id: req.params.id}})
            return res.json({ statusCode: 200 })
        } catch (error) {
            return res.json({ statusCode: 404 })
        }
    }
}

module.exports = DriverController;