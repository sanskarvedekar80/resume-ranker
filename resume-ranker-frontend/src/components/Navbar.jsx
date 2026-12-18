import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";


function Navbar() {
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] =
    useState(false);

  const [showNotifications, setShowNotifications] =
    useState(false);

  const notificationRef = useRef(null);

   const [notifications, setNotifications] =
        useState([]);

  const name =
    localStorage.getItem("name") || "User";

  const role =
    localStorage.getItem("role") || "User";

  const unreadCount =
    notifications.filter(
      (notification) => !notification.read
    ).length;

const loadNotifications = async () => {

  try {

    const response =
      await apiFetch(
        "/api/notifications"
      );


    if (!response.ok) {

      throw new Error(
        "Failed to load notifications"
      );

    }


    const data =
      await response.json();


    // Only load unread notifications
    // into the bell notification center

    const unreadNotifications =
      data.filter(
        (notification) =>
          !notification.read
      );


    setNotifications(
      unreadNotifications
    );


  } catch (error) {

    console.error(
      "Error loading notifications:",
      error
    );

  }

};
  // Close notification dropdown when clicking outside
  useEffect(() => {

  loadNotifications();


  const interval = setInterval(

    () => {

      // Don't refresh while user is
      // actively reading the dropdown

      if (!showNotifications) {

        loadNotifications();

      }

    },

    10000

  );


  return () => {

    clearInterval(
      interval
    );

  };

}, [showNotifications]);


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);


  const handleLogout = () => {
    localStorage.removeItem("token");

    localStorage.removeItem("name");

    localStorage.removeItem("email");

    localStorage.removeItem("role");

    navigate("/login");
  };


const toggleNotifications = () => {

  if (showNotifications) {

    closeNotifications();

  } else {

    setShowNotifications(true);

  }

};

const markAsRead = async (id) => {

  try {

    const response =
      await apiFetch(
        `/api/notifications/${id}/read`,
        {
          method: "PUT",
        }
      );


    if (!response.ok) {

      throw new Error(
        "Failed to mark notification as read"
      );

    }


    setNotifications(
      (previousNotifications) =>
        previousNotifications.map(
          (notification) =>
            notification.id === id
              ? {
                  ...notification,
                  read: true,
                }
              : notification
        )
    );


  } catch (error) {

    console.error(
      "Error marking notification as read:",
      error
    );

  }

};


const markAllAsRead = async () => {

  try {

    const response =
      await apiFetch(
        "/api/notifications/read-all",
        {
          method: "PUT",
        }
      );


    if (!response.ok) {

      throw new Error(
        "Failed to mark all notifications as read"
      );

    }


    setNotifications(
      (previousNotifications) =>
        previousNotifications.map(
          (notification) => ({
            ...notification,
            read: true,
          })
        )
    );


  } catch (error) {

    console.error(
      "Error marking all notifications as read:",
      error
    );

  }

};
const getNotificationIcon = (type) => {
  switch (type) {
    case "CANDIDATE":
      return "👤";

      case "CANDIDATE_DELETED":
       return "🗑️";

    case "RESUME":
      return "📄";

    case "JOB":
      return "💼";

    case "JOB_DELETED":
      return "🗑️";

    case "SHORTLIST":
      return "⭐";

    default:
      return "🔔";
  }
};

const getTimeAgo = (createdAt) => {

  if (!createdAt) {

    return "";

  }


  const notificationTime =
    new Date(createdAt);

  const now =
    new Date();


  const difference =
    Math.floor(
      (now - notificationTime) / 1000
    );


  if (difference < 60) {

    return "Just now";

  }


  const minutes =
    Math.floor(
      difference / 60
    );


  if (minutes < 60) {

    return `${minutes} min ago`;

  }


  const hours =
    Math.floor(
      minutes / 60
    );


  if (hours < 24) {

    return `${hours} hour${
      hours !== 1 ? "s" : ""
    } ago`;

  }


  const days =
    Math.floor(
      hours / 24
    );


  return `${days} day${
    days !== 1 ? "s" : ""
  } ago`;

};

const handleNotificationClick =
  async (notification) => {


    // Mark notification as read

    await markAsRead(
      notification.id
    );


    // Navigate based on type

    switch (notification.type) {

      case "CANDIDATE":

        navigate("/candidates");

        break;

        case "CANDIDATE_DELETED":
        navigate("/candidates");
        break;


      case "RESUME":

        navigate("/candidates");

        break;


      case "JOB":

        navigate("/jobs");

        break;

        case "JOB_DELETED":
        navigate("/jobs");
        break;


      case "SHORTLIST":

        navigate("/shortlisted");

        break;


      default:

        break;

    }

  };

const closeNotifications = () => {

  setNotifications(
    (previousNotifications) =>
      previousNotifications.filter(
        (notification) =>
          !notification.read
      )
  );


  closeNotifications();

};


  return (
    <>
      <header className="navbar">

        <div className="navbar-search">

          <span className="search-icon">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search candidates, jobs..."
          />

        </div>


        <div className="navbar-right">

          {/* Notification Section */}
          <div
            className="notification-wrapper"
            ref={notificationRef}
          >

            <button
              className="notification-btn"
              type="button"
              onClick={toggleNotifications}
              aria-label="Notifications"
            >
              🔔

              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 9
                    ? "9+"
                    : unreadCount}
                </span>
              )}

            </button>


            {/* Notification Dropdown */}
            {showNotifications && (

              <div className="notification-dropdown">

                <div className="notification-header">

                  <div>

                    <h3>
                      Notifications
                    </h3>

                    <span>
                      {unreadCount} unread
                    </span>

                  </div>


                  {unreadCount > 0 && (

                    <button
                      type="button"
                      className="mark-read-btn"
                      onClick={markAllAsRead}
                    >
                      Mark all as read
                    </button>

                  )}

                </div>


                <div className="notification-list">

                  {notifications.length === 0 ? (

                    <div className="notification-empty">

                      <span>
                        🔔
                      </span>

                      <p>
                        No notifications yet
                      </p>

                    </div>

                  ) : (

                    notifications.map(
                      (notification) => (

                        <button
                          key={notification.id}
                          type="button"
                          className={
                            `notification-item ${
                              !notification.read
                                ? "unread"
                                : ""
                            }`
                          }
                         onClick={() =>
                          handleNotificationClick(
                            notification
                          )
                        }
                        >

                         <div className="notification-icon">

                          {getNotificationIcon(
                            notification.type
                          )}

                        </div>


                          <div className="notification-content">

                              <strong>
                                {notification.title}
                              </strong>


                              <p>
                                {notification.message}
                              </p>


                              <span className="notification-time">

                                {getTimeAgo(
                                  notification.createdAt
                                )}

                              </span>

                            </div>


                          {!notification.read && (

                            <span className="unread-dot" />

                          )}

                        </button>

                      )
                    )

                  )}

                </div>

              </div>

            )}

          </div>


          <div
              className="user-profile"
              onClick={() => navigate("/profile")}
              style={{ cursor: "pointer" }}
            >

            <div className="user-avatar">

              {name.charAt(0).toUpperCase()}

            </div>


            <div className="user-info">

              <strong>
                {name}
              </strong>

              <span>
                {role}
              </span>

            </div>

          </div>


          <button
            className="logout-btn"
            type="button"
            onClick={() =>
              setShowLogoutModal(true)
            }
          >

            Logout

          </button>

        </div>

      </header>


      {/* Logout Confirmation Modal */}

      {showLogoutModal && (

        <div className="logout-modal-overlay">

          <div className="logout-modal">

            <div className="logout-modal-icon">

              ↪

            </div>


            <h2>
              Log out?
            </h2>


            <p>

              Are you sure you want to log out
              of your Resume Ranker account?

            </p>


            <div className="logout-modal-actions">

              <button
                className="cancel-btn"
                type="button"
                onClick={() =>
                  setShowLogoutModal(false)
                }
              >

                Cancel

              </button>


              <button
                className="confirm-logout-btn"
                type="button"
                onClick={handleLogout}
              >

                Log out

              </button>

            </div>

          </div>

        </div>

      )}

    </>
  );
}

export default Navbar;