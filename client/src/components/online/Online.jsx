import { IMAGE_BASE_URL } from "../../serviceUrls";
import "./online.css";

export default function Online({user}) {

  return (
    <li className="rightbarFriend">
      <div className="rightbarProfileImgContainer">
        <img className="rightbarProfileImg" src={IMAGE_BASE_URL+user.profilePicture} alt="" />
        <span className="rightbarOnline"></span>
      </div>
      <span className="rightbarUsername">{user.username}</span>
    </li>
  );
}
