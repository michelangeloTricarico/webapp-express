const express = require("express")
const app = express()
const port = 3000
const moviesRouter = require("./routers/movieRouters.js")
const logRequest = require("./middleware/logRequest.js")
const serverError = require("./middleware/serverError.js")
const notFound = require("./middleware/notFound.js")


//register static asset
app.use(express.static("public"))
app.use(express.json())
app.use(logRequest)

//start the server listener
app.listen(port, () =>{console.log(`Server listening c`)})

// Routes definition
app.get("/",(req,res)=>{
    res.json({
        message: "Welcome in my server blog"
    })
})

app.use("/movies",moviesRouter)

app.use(serverError)
app.use(notFound)