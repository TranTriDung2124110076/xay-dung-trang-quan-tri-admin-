<?php

return [
    'validation_failed' => 'The given data was invalid.',
    'forbidden' => 'You do not have permission to access or modify this resource.',
    'not_found' => 'The requested resource was not found.',
    'too_many_requests' => 'Too many requests. Please try again in a few minutes.',

    'validation' => [
        'username_format' => 'Username may only contain letters, numbers, dots (.) and underscores (_).',
    ],

    'auth' => [
        'register_success' => 'Account registered successfully.',
        'login_success' => 'Logged in successfully.',
        'logout_success' => 'Logged out successfully.',
        'invalid_credentials' => 'Invalid username or password.',
        'account_locked' => 'Your account has been locked by an Administrator.',
        'unauthenticated' => 'Unauthenticated or session expired. Please log in again.',
        'admin_only' => 'This action is restricted to System Administrators.',
    ],

    'password' => [
        'current_incorrect' => 'The current password is incorrect.',
        'changed' => 'Password changed successfully. Other devices have been logged out.',
        'reset_code_sent' => 'If the email exists in our system, a 6-digit recovery code has been sent.',
        'reset_code_invalid' => 'The recovery code is invalid or has expired.',
        'reset_success' => 'Password reset successfully. Please log in with your new password.',
        'reset_email_subject' => '[SmartExpense] Your Password Recovery Code',
        'reset_email_greeting' => 'Hello :name,',
        'reset_email_body' => 'Your OTP code to reset your password is valid for :minutes minutes:',
        'reset_email_ignore' => 'If you did not request a password reset, please ignore this email.',
    ],

    'profile' => [
        'updated' => 'Profile updated successfully.',
        'avatar_updated' => 'Avatar updated successfully.',
        'avatar_deleted' => 'Avatar removed successfully.',
    ],

    'settings' => [
        'updated' => 'Application settings saved successfully.',
    ],

    'device' => [
        'unknown' => 'Mobile Device',
        'not_found' => 'Current device record not found.',
        'updated' => 'Device information updated successfully.',
        'revoked' => 'Device session revoked successfully.',
    ],

    'wallet' => [
        'created' => 'Wallet created successfully.',
        'updated' => 'Wallet updated successfully.',
        'deleted' => 'Wallet deleted successfully.',
        'not_owned' => 'The selected wallet does not exist or does not belong to you.',
    ],

    'category' => [
        'created' => 'Category created successfully.',
        'updated' => 'Category updated successfully.',
        'deleted' => 'Category deleted successfully.',
        'not_found' => 'Category not found or invalid.',
        'type_mismatch' => 'Category type does not match transaction type (Income / Expense).',
    ],

    'transaction' => [
        'created' => 'Transaction recorded successfully.',
        'updated' => 'Transaction updated successfully.',
        'deleted' => 'Transaction deleted and wallet balance restored.',
        'image_uploaded' => 'Receipt image uploaded successfully.',
        'image_deleted' => 'Receipt image deleted.',
    ],

    'transfer' => [
        'created' => 'Wallet transfer completed successfully.',
        'deleted' => 'Transfer cancelled and balances restored for both wallets.',
        'same_wallet' => 'Source wallet and destination wallet must be different.',
        'insufficient_balance' => 'Insufficient balance in source wallet to cover transfer amount and fee.',
    ],

    'currency' => [
        'rate_updated' => 'Exchange rate updated successfully. Historical transaction values remain unchanged.',
    ],

    'budget' => [
        'created' => 'Budget created successfully.',
        'updated' => 'Budget updated successfully.',
        'deleted' => 'Budget deleted successfully.',
    ],

    'savings' => [
        'goal_created' => 'Savings goal created successfully.',
        'goal_updated' => 'Savings goal updated successfully.',
        'goal_deleted' => 'Savings goal deleted.',
        'contribution_added' => 'Savings contribution recorded successfully.',
        'contribution_deleted' => 'Contribution removed and balance restored.',
    ],

    'recurring' => [
        'created' => 'Recurring transaction created successfully.',
        'updated' => 'Recurring transaction updated successfully.',
        'deleted' => 'Recurring transaction deleted.',
        'processed' => 'Recurring transaction occurrence recorded successfully.',
        'inactive' => 'This recurring transaction is inactive.',
        'already_processed' => 'This occurrence has already been processed (duplicate prevented).',
    ],

    'notification' => [
        'marked_read' => 'Notification marked as read.',
        'all_marked_read' => 'All notifications marked as read.',
        'deleted' => 'Notification deleted.',
    ],

    'sync' => [
        'completed' => 'Data synchronized successfully.',
        'completed_with_conflicts' => 'Sync completed with conflicts that require your review.',
        'conflict_resolved' => 'Data conflict resolved successfully.',
    ],
];