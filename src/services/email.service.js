
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"bankb" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};
async  function  sendRegistrationEmail(userEmail,name){
   const subject = "welcome to backend ledger!";
   
   const text = '"hello subcriber!",\n\n thank you for registering at backend ledger we are exicieted to haveyou on board \n\n -team backend ledger' 
   const html = '<p>Hello !,</p><p>thankyou for registering at backend ledger</p><p> Aditya kumar </p> -CEO'
   await sendEmail(userEmail,subject,text,html);
} async function sendTransactionEmail(userEmail, name,amount,toAccount){
   const subject = 'Transaction Successful!';
   const text = `hello ${name},</p><p>Your transaction of ${amount }to account ${toAccount} was successful.\n\nBest regards,\nThe Backend Ledger`
   const html = `<p>Hello ${name},<p> ${name},</p><p>Your transaction of ${amount}to account ${toAccount} was successful.</p><p>Best regards,<br>The Backend Ledger Team`
  
  await sendEmail(userEmail,subject,text,html);
  }

  async function sendTransactionFailureEmail(userEmail,name,amount,toAccount){
    const subject = 'Transaction Failed';
    const text = `Hello ${name},\n\n we regret to inform you that transaction of ${amount}to account ${toAccount} Failed.\n\n Inconvienced is deeply regreted\nThe backend Ledger`
    const html = `<p>Hello ${name},</p><p>we regret to inform you that your transaction of ${amount} got Failed.</p><p>inconvience is deeply regreted<br>The backend Ledger`
  await sendEmail(userEmail,subject,text,html);
  }
module.exports = {
    sendRegistrationEmail,
    sendTransactionEmail,
    sendTransactionFailureEmail
    
};