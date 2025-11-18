import React from 'react';

interface ResetPasswordProps {
    resetLink: string;
    resetStatus: boolean;
}

const ResetPassword = ({ resetLink, resetStatus }: ResetPasswordProps) => {
    return (
        <div>
            {!resetStatus ? <div>
                <h4>Reset Password</h4>
                <p>Click <a href={resetLink}>here</a> to reset your password</p>
                <p>Here is the link if the button does not work: {resetLink}</p>
            </div> : <div>
                <h4>Password reset successfully</h4>
                <p>Click <a href={resetLink}>here</a> to login</p>
                <p>Here is the link if the button does not work: {resetLink}</p>
            </div>}
        </div>
    )
};

export default ResetPassword;