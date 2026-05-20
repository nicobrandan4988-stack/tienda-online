const express = require("express")
const cors = require("cors")
const fs = require("fs")
const jwt = require("jsonwebtoken")

const app = express()

app.use(cors())
app.use(express.json())

const SECRET = "shopsbr-secret"

const archivo = "productos.json"

/* LEER */

function leerProductos(){

if(!fs.existsSync(archivo)) return []

return JSON.parse(fs.readFileSync(archivo,"utf-8"))

}

/* GUARDAR */

function guardarProductos(data){

fs.writeFileSync(archivo,JSON.stringify(data,null,2))

}

/* PRODUCTOS PUBLICOS */

app.get("/productos",(req,res)=>{

res.json(leerProductos())

})

/* LOGIN */

app.post("/login",(req,res)=>{

const {user,pass} = req.body

if(user==="admin" && pass==="1234"){

const token = jwt.sign({user},SECRET,{expiresIn:"2h"})

return res.json({token})

}

res.status(401).json({message:"Login incorrecto"})

})

/* AUTH */

function auth(req,res,next){

const token = req.headers.authorization

if(!token) return res.status(403).json({message:"Sin token"})

try{

jwt.verify(token,SECRET)

next()

}catch{

res.status(403).json({message:"Token inválido"})

}

}

/* AGREGAR PRODUCTO */

app.post("/productos",auth,(req,res)=>{

let productos = leerProductos()

let nuevo = {

id:Date.now(),

nombre:req.body.nombre,

precio:Number(req.body.precio),

imagen:req.body.imagen

}

productos.push(nuevo)

guardarProductos(productos)

res.json(nuevo)

})

/* ELIMINAR */

app.delete("/productos/:id",auth,(req,res)=>{

let productos = leerProductos()

productos = productos.filter(p=>p.id != req.params.id)

guardarProductos(productos)

res.json({ok:true})

})

/* EDITAR */

app.put("/productos/:id",auth,(req,res)=>{

let productos = leerProductos()

let id = Number(req.params.id)

let producto = productos.find(p=>p.id===id)

producto.nombre=req.body.nombre
producto.precio=req.body.precio
producto.imagen=req.body.imagen

guardarProductos(productos)

res.json(producto)

})

app.listen(3000,()=>{

console.log("Servidor corriendo en http://localhost:3000")

})