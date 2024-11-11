/* eslint-disable react/react-in-jsx-scope */
const AuthLayout = ({
    children
}: {
    children:React.ReactNode;
}) => {
    return(
        <div className="flex items-center justify-center h-full">
            {children}
        </div>
    )
}

export default AuthLayout;