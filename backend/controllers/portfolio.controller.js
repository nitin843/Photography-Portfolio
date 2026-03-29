// import { con } from "../dbconfig/connect.js";
const {pool} = require('../config/database')
class PortfolioController {
    static createData = (req, res) => {
        console.log("req body ", req.body);
        const { name, age, hobby } = req.body;

        const insert_query = "INSERT INTO portfoliio_items(name, age, hobby)VALUES($1, $2, $3)";

        pool.query(insert_query, [name, age, hobby], (err, result) => {
            if (err) {
                res.send("Error occured while inserting");
            } else {
                res.send("Inserted successfully ")
            }
        })
    }

    static getPortfolio = (req, res) => {
        const data = "SELECT * FROM portfolio_items";

        pool.query(data, [], (err, result) => {
            if (err) {
                res.send("Error while fetching data ");
            } else {
                res.send(result.rows)
            }
        })
    }

    static updatePortfolio = (req, res) => {
        console.log("updated data ", req.body)
        const {id} = req.params;

        const {title, category, date, description, image_url, thumbnail_url} = req.body;

        const updated_query = "UPDATE portfolio_items SET title=$1, category=$2, date=$3, description=$4, image_url=$5, thumbnail_url=$6 WHERE id=$7";

        pool.query(updated_query, [title, category, date, description, image_url, thumbnail_url, id], (err, result)=>{
            if(err) {
                res.send("Error occured while updating portfolio")
            } else {
                res.send("Portfoli updated successfully ")
            }
        })
    }

    static deletePortfolio = (req, res) => {
        const {id} = req.params;
        
        const deleted_query = "DELETE FROM portfolio_items WHERE id=$1";

        pool.query(deleted_query, [id], (err, result)=>{
            if (err) {
                res.send("Error occured while delting portfolio")
            } else {
                res.send("Portfolio deleted successfully ")
            }
        })
    }
}


module.exports = {
    PortfolioController
}