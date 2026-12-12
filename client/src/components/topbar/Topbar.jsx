import "./topbar.css";
import ExitToAppIcon from "@material-ui/icons/ExitToApp";
import { Link, useHistory } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

export default function Topbar() {
  const { dispatch } = useContext(AuthContext);
  const history = useHistory();

  function handleLogout() {
    localStorage.removeItem("user");
    dispatch({ type: "LOGOUT" });
    history.replace("/login");
  }

  return (
    <div className="topbarContainer">
      <div className="topbarLeft">
        <Link to="/" style={{ textDecoration: "none" }}>
          <span className="logo">ChatApp</span>
        </Link>
      </div>
      <div className="topbarCenter" />
      <div className="topbarRight">
        <div className="topbarIcons">
          <button className="topbarIconItem topbarLogout" type="button" onClick={handleLogout}>
            Log-out
            <ExitToAppIcon aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
