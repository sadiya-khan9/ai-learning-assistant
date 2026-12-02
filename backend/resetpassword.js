
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User.js';
import bcrypt from 'bcryptjs';

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const user = await User.findOne({
            email: 'alex@example.com'
        }).select('+password');

        if (!user) {
            console.log('User not found');
            return;
        }

        const newPassword = 'Alex@123456';

        user.password = newPassword;
        await user.save();

        // Verify the saved password
        const updatedUser = await User.findOne({
            email: 'alex@example.com'
        }).select('+password');

        const isValid = await bcrypt.compare(
            newPassword,
            updatedUser.password
        );

        console.log('Password reset completed.');
        console.log('Password verification:', isValid);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();
