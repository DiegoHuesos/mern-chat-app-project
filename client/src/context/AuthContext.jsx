import { createContext, useEffect, useReducer } from "react";
import AuthReducer from "./AuthReducer";

function readStoredUser() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || typeof user !== "object" || !user._id) return null;
    delete user.password;
    return user;
  } catch {
    return null;
  }
}

const INITIAL_STATE = {
  user: null,
  isFetching: false,
  error: false,
};

export const AuthContext = createContext(INITIAL_STATE);

export const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(AuthReducer, INITIAL_STATE, (state) => ({
    ...state,
    user: readStoredUser(),
  }));
  
  useEffect(()=>{
    if (state.user) {
      const { password, ...profile } = state.user;
      localStorage.setItem("user", JSON.stringify(profile));
    } else {
      localStorage.removeItem("user");
    }
  },[state.user])
  
  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        isFetching: state.isFetching,
        error: state.error,
        dispatch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
