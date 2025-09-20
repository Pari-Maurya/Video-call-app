// all the backend stuff
import express from "express";
import https from "https";
import {Server} from "socket.io";
import fs from "fs";
const app = express();
const httpsServer = https.createServer({
  cert : fs.readFileSync('./cert/server.crt'),
  key: fs.readFileSync('./cert/server.key')
},app);
app.use(express.static('public'));
const io = new Server(httpsServer, {cros:{origin:"*"}});
//on means listen
//emit means send
//socket means connection between server and one client
//sockets means connection between server and all clients
io.on(
  "connection",socket =>{
    socket.on('join-meeting',()=>{
      const peers = [...io.sockets.sockets.keys()].filter(id=>id!==socket.id);
      socket.emit('peers',peers); //event fire to the client who just joined
      socket.broadcast.emit('new-peer',socket.id)
    });
    socket.on('leave-meeting',()=>{

    });
    socket.on("signal",({to,description, candidate})=>{
      if(to){
        io.to(to).emit("signal",{
          from: socket.id,
          description,
          candidate
        });
      }
      
    })
  })
//app.use(middleware)
httpsServer.listen(1234, err=>{
    if(err) {
      console.log('sever crash', err);
    }else{
      console.log('server is running on port 1234','https://localhost:1234');
    }
  })
