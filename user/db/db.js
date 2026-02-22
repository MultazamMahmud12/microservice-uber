 const mongoose = require('mongoose');

 function connect(){
    console.log('Attempting to connect to MongoDB...');
    console.log('MONGO_URL:', process.env.MONGO_URL ? 'URL is set' : 'URL is NOT set');
    
    mongoose.connect(process.env.MONGO_URL,{
       serverSelectionTimeoutMS: 5000,
    }).then(()=>{
        console.log('✅ Connected to MongoDB successfully');
    }).catch((err)=>{
        console.error('❌ Error connecting to MongoDB');
        console.error('Error name:', err.name);
        console.error('Error message:', err.message);
        console.error('Error code:', err.code);
    })
}

module.exports = connect