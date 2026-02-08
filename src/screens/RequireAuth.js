import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../redux/auth/authSlice";
import { useAuthenticateQuery } from "../redux/authenticate/authenticateApiSlice";

const RequireAuth = ({ children, allowedRole }) => {
    // const dispatch = useDispatch();
    // const token = useSelector((state) => state?.auth?.token);
    // const user = useSelector((state) => state.auth.user);

    // const { data, isLoading, isSuccess, isError, error } = useAuthenticateQuery();
    // const [authChecked, setAuthChecked] = useState(false);

    // useEffect(() => {
    //     let isMounted = true;

    //     if (isMounted) {
    //         if (isError && error?.status === 403) {
    //             setAuthChecked(true);
    //         }

    //         if (isSuccess && data?.data) {
    //             // Only dispatch if user is not set or if the ID is different to avoid infinite loop
    //             if (!user || user.id !== data.data.id) {
    //                  dispatch(setCredentials({ accessToken: token, user: data.data }));
    //             }
    //             setAuthChecked(true);
    //         }
    //     }

    //     return () => {
    //         isMounted = false;
    //     };
    // }, [isError, isSuccess, error?.status, dispatch, data, user, token]);

    // if (isLoading || !authChecked) {
    //     return (
    //         <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
    //             <ActivityIndicator size="large" color="#2196F3" />
    //             <Text style={{ marginTop: 10 }}>Checking authentication...</Text>
    //         </View>
    //     );
    // }

    // if (!user && authChecked) {
    //     return null;
    // }

    // if (allowedRole && !allowedRole.includes(user?.role)) {
    //     return (
    //         <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
    //             <Text>Unauthorized Access</Text>
    //         </View>
    //     );
    // }

    console.log("RequireAuth: Bypassing auth check");
    return children;
};

export default RequireAuth;
