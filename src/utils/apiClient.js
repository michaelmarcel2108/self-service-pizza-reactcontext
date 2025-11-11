import axios from "axios"; 
// const token = localStorage.getItem("token"); 

const token = "29|4Afvo1XoDrq8m1n1P3QyGrqwits9sdH1Bh6cgKBbc6795056"; 
const apiClient = axios.create({ 
    baseURL: "http://127.0.0.1:8000/api", 
    headers: { 
    "Content-Type": "application/json", 
    Accept: "application/json", 
    Authorization: 'Bearer ' + token, 
    }, 
}); 
export default apiClient;