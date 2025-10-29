import cors from "cors"
import express from "express"
import axios from "axios"



//Primera Parte
const app = express()
const puerto = 3000


type LD = {
    id: number,
    filmName: string,
    rotationType: string,
    region: string,
    lengthMinutes: number,
    videoFormat: string
}


let LDS = [
    {id:1,filmName:"Primera",rotationType: "CLV",region:"España",lenghtMinutes:23,videoFomart:"PAL"},
    {id:2,filmName:"xd",rotationType: "CAL",region:"Francia",lenghtMinutes:18,videoFomart:"NTSC"},
    {id:3,filmName:"Tercera",rotationType: "CAL",region:"Marruecos",lenghtMinutes:23,videoFomart:"PAL"}
]

app.use(cors())
app.use(express.json())


//ruta para todos los discos
app.get("/ld",(req,res)=>{
    return res.status(200).json(LDS)
})


app.get("/id/:id",(req,res)=>{
    const id = req.params.id
    if(id == undefined) {return res.status(400).send("Error, se necesita un id")}

    const disco = LDS.filter((disc)=> disc.id.toString() === id)
    if(!disco) {return res.status(404).send("Error, dispositivo no encontrado")}

    return res.status(200).json(disco)
})

app.post("/ld",(req,res)=>{
    const {filmName,rotationType,region,lenghtMinutes,videoFormat} = req.body

    //al añadir uno siempre tendra el id del tamaño +1
    const nuevoId = LDS.length +1 

    if(typeof(filmName) !== "string" || typeof(rotationType) !== "string" ||typeof(region) !== "string" || typeof(lenghtMinutes) !== "number" || typeof(videoFormat) !== "string"){
        return res.status(400).send("Algun tipo no es valido")
    }



    if(filmName.trim()==="" || rotationType.trim()==="" || region.trim() ==="" || videoFormat.trim()==="" || lenghtMinutes=== undefined){
        return res.status(400).send("hay algun parametro vacio")
    }
    //hay que tener todos los parametros para poder añadir un ld
    if(!filmName || !rotationType || !region || !lenghtMinutes || !videoFormat){
        return res.status(400).send("Error, se necesitan todos los parametros")
    }

    //los tipos rotationType y videoFormat solo tienen dos opciones
    if(rotationType.toUpperCase() != "CAV" && rotationType.toUpperCase() != "CLV"){
        return res.status(404).send("Error, tipo de rotationType no disponible")
    }
    if(videoFormat.toUpperCase() !="NTSC" && videoFormat.toUpperCase() !="PAL"){
        return res.status(404).send("Error,tipo de videoFormat no disponible")
    }


    const nuevoLd = {
        id:nuevoId,
        ...req.body
    }

    LDS.push(nuevoLd)
    return res.status(200).json(nuevoLd)

})

app.delete("/ld/:id",(req,res)=>{
    const id = req.params.id
    if(id.length ==0) {return res.status(404).send("Error, id no especificado")}
    
    const ld = LDS.filter((disc)=> disc.id.toString() == id)

    if(!ld) {return res.status(404).send("Error, Dispositivo no encontrado")}
    
    LDS = LDS.filter((disc)=> disc.id.toString() != id)
    return res.status(200).send("Ok,LD eliminado")
    
})

app.put("/lds/:id", (req, res) => {
    const ID = Number(req.params.id);

    const index = LDS.findIndex((elem) => elem.id === ID);
    if (index === -1) {
        return res.status(404).send("No se ha encontrado el LD con ese id");
    }

    const { filmName, rotationType, region, lenghtMinutes, videoFormat } = req.body;

    if (filmName !== undefined) {
        if (typeof filmName !== "string" || filmName.trim() === "") {
            return res.status(400).send("El nombre de la película no es válido");
        }
    }

    if (rotationType !== undefined) {
        const tiposderotacion = ["CAV", "CLV"];
        if (!tiposderotacion.includes(rotationType.toUpperCase())) {
            return res.status(400).send("Tipo de rotationType no disponible");
        }
    }

    if (region !== undefined) {
        if (typeof region !== "string" || region.trim() === "") {
            return res.status(400).send("La región no es válida");
        }
    }

    if (lenghtMinutes !== undefined) {
        if (typeof lenghtMinutes !== "number" || lenghtMinutes <= 0) {
            return res.status(400).send("La duración debe ser un número mayor que 0");
        }
    }

    if (videoFormat !== undefined) {
        const formatos = ["NTSC", "PAL"];
        if (!formatos.includes(videoFormat.toUpperCase())) {
            return res.status(400).send("Tipo de videoFormat no disponible");
        }
    }

    LDS[index] = { ...LDS[index], ...req.body };
    res.status(200).json({
        message: "LD actualizado correctamente",
        updatedLD: LDS[index],
    });
});


app.listen(puerto, () => {
    console.log("Server started at port " + puerto)
})


const testApi=async()=>{    
    try{
        const lds=(await axios.get<LD[]>("http://localhost:3000/ld")).data  
        console.log("Todos los LDS", lds)

        const ld=(await axios.get<LD>("http://localhost:3000/id/1")).data   
        console.log("UN LD", ld)


        const ldnuevo=(await axios.post<LD[]>("http://localhost:3000/ld",{     
            filmName : "cuarto",
            rotationType: "CAV",
            region: "Fosa Marianas",
            lenghtMinutes: 110,
            videoFormat: "NTSC"
        })).data

        console.log("Ld añadido: ", ldnuevo)

        const modificado = (await axios.put<LD[]>("http://localhost:3000/lds/1", {
            lengthMinutes: 20
        })).data

        console.log("Modificado el tiempo correctamente: ", modificado)

        const borrado=(await axios.delete<LD[]>("http://localhost:3000/ld/3")).data      
        console.log("LD borrado ", borrado)

        const finallds=(await axios.get<LD[]>("http://localhost:3000/ld")).data  
        console.log("Todos los LDS", finallds)


    }catch(err){

    if (axios.isAxiosError(err)) {
      console.log("Error en la petición:", err.message);
    } else {
      console.log("Error general:", err);
    }
    }

}


setTimeout(()=>{testApi()},1000)