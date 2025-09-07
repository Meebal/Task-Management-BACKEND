
// Handles scheduled task reminders: daily, weekly, monthly, and overdue
const cron = require('node-cron');
const Task = require('./models/Task');   // fixed import
const User = require('./models/User');   // include User if needed for populate
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

// Setup email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Helper func to send reminder emails
const sendReminderEmail = async (task, message) => {
    try {
        await transporter.sendMail({
            to: task.user.email,
            subject: `Reminder: ${task.title}`,
            html: `
                <h3>Hi ${task.user.name},</h3>
                <p>${message}</p>
                <p>Task: <b>${task.title}</b></p>
                <p>Deadline: ${task.deadline.toDateString()}</p>
            `
        });
        console.log(`Reminder sent to ${task.user.email} for task: ${task.title}`);
    } catch(err) {
        console.log('Error sending email:', err);
    }
};

//DAILY REMINDERS:Every day at 8 AM
cron.schedule('0 8 * * *', async () => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const tasks = await Task.find({ deadline: { $lte: today }, completed: false }).populate('user');
    for(const task of tasks) {
        await sendReminderEmail(task, 'Daily reminder: Task due today.');
    }
});

// WEEKLY REMINDERS Every Monday at 9 AM
cron.schedule('0 9 * * 1', async () => {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    const tasks = await Task.find({ deadline: { $gte: today, $lte: nextWeek }, completed: false }).populate('user');
    for(const task of tasks) {
        await sendReminderEmail(task, 'Weekly reminder: Task due this week.');
    }
});

// MONTHLY REMINDERS On the 1st of every month at 10 AM
cron.schedule('0 10 1 * *', async () => {
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);
    const tasks = await Task.find({ deadline: { $gte: today, $lte: nextMonth }, completed: false }).populate('user');
    for(const task of tasks) {
        await sendReminderEmail(task, 'Monthly reminder: Task due this month.');
    }
});

//  OVERDUE TASK NOTs; Every day at 12 PM
cron.schedule('0 12 * * *', async () => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const overdueTasks = await Task.find({ deadline: { $lt: today }, completed: false }).populate('user');
    for(const task of overdueTasks) {
        await sendReminderEmail(task, 'Overdue task! Complete it as soon as possible.');
    }
});
