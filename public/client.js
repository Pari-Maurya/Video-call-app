let localStream;
let socket;
let peers={}; 
async function joinMeeting() {
  //this is the code to get the local video and audio stream
  localStream = await navigator.mediaDevices.getUserMedia({ video: {facingMode:"user"}, audio: true });
  const video = document.querySelector("#local-video");
  video.srcObject = localStream;
  // this is for socket+ webrtc
  socket = io();
  registerSocketEvents();
  socket.emit('join-meeting');
}   
function registerSocketEvents(){
  socket.on('peers', async(peers)=>{
    for(let id of peers){
      const pc = makePeerConnection(id);
      pc.setLocalDescription(await pc.createOffer());
      socket.emit("signal", { to: id, description: pc.localDescription });
    }
});
 socket.on('signal',async({from,description, candidate})=>{
    const pc = makePeerConnection(id);
    if(description){
      if(description.type == 'offer'){
        pc.setRemoteDescription(description);
        pc.setLocalDescription( await pc.createAnswer());
        socket.emit("signal", { to:from, description: pc.localDescription });
      }
      else{
        await pc.setRemoteDescription(description);
      }
    }
    if(candidate){
      await pc.addIceCandidate(candidate);
    }
 });
}
function makePeerConnection(id){
  //already have a peer connection
  if(peers[id]){
    return peers[id];
  }
  //make a new peer connection
  const pc = new RTCPeerConnection({
    iceServers:[
      {urls: 'stun:stun.l.google.com:19302'},
    ]
  });
  // audio + video
  localStream.getTracks().forEach(track=>{
    pc.addTrack(track, localStream);
  });
  //public id - stun server - candidate
  pc.onicecandidate = e=>{
    if(e.candidate){
      socket.emit("signal", { to:id, candidate: e.candidate });
    } }
    //dynamic video render for all peers
    pc.ontrack = e=>{
      let video = document.getElementById(id);
      if(!video){
        const grid = document.getElementById("grid");
        video = document.createElement("video");
        video.id = id;
        video.autoplay = true;
        video.className = "tile";
        grid.appendChild(video);
      }
    }
} 
