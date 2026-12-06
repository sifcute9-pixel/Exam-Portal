
import React, { useState } from "react";
import "./Sidebar.css";

import { FaBars, FaUserAlt } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";
import { NavLink, useLocation } from "react-router-dom";
import { TbReport } from "react-icons/tb";

const SidebarUser = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const toggle = () => setIsOpen(!isOpen);

  const menuItems = [
    {
      path: "/profile",
      name: "Profile",
      icon: <FaUserAlt />,
    },
    {
      path: "/quizResults",
      name: "Report Card",
      icon: <TbReport />,
    },
    {
      path: "/quizzes",
      name: "All Quizzes",
      icon: <MdQuiz />,
    },
  ];

  const isActive = (path) => {
    if (path === "/quizzes") {
      return [
        "/quizzes",
        "/quizManual",
        "/questions",
        "/quizReview",
      ].includes(location.pathname);
    }

    return location.pathname === path;
  };

  return (
    <div
      className="container"
      style={{
        display: "flex",
        width: "auto",
        margin: "0px",
        padding: "0px",
      }}
    >
      <div
        style={{ width: isOpen ? "12em" : "3em" }}
        className="sidebar"
      >
        <div className="top_section">
          <div
            style={{ marginLeft: isOpen ? "50px" : "0px" }}
            className="bars"
          >
            <FaBars onClick={toggle} />
          </div>
        </div>

        {menuItems.map((item) => (
          <NavLink
            to={item.path}
            key={item.path}
            className={
              isActive(item.path)
                ? "sidemenulink sidemenulink-active"
                : "sidemenulink"
            }
          >
            <div className="icon">{item.icon}</div>

            <div
              style={{
                display: isOpen ? "block" : "none",
              }}
              className="link_text"
            >
              {item.name}
            </div>
          </NavLink>
        ))}
      </div>

      <main>{children}</main>
    </div>
  );
};

export default SidebarUser;
