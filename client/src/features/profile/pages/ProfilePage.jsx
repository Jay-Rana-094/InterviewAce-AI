import { useEffect, useState } from "react";

import ProfileHero from "../components/ProfileHero";
import QuickStats from "../components/QuickStats";
import Achievements from "../components/Achievements";
import RecentActivity from "../components/RecentActivity";
import EditProfileModal from "../components/EditProfileModal";
import ShareProfileCard from "../components/ShareProfileCard";

import { getReport } from "@/services/reportService";
import {
  getRecentActivity,
  getProfile,
} from "@/services/profileService";

const ProfilePage = () => {
  const localUser = JSON.parse(
    localStorage.getItem("user")
  );

  const [user, setUser] = useState(localUser);

  const [report, setReport] = useState(null);

  const [activity, setActivity] = useState([]);

  const [openModal, setOpenModal] =
    useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          reportData,
          activityData,
          profileData,
        ] = await Promise.all([
          getReport(user.id),
          getRecentActivity(user.id),
          getProfile(user.id),
        ]);

        setReport(reportData);

        setActivity(activityData);

        const updatedUser = {
          ...user,
          ...profileData,
          id: profileData._id,
        };

        setUser(updatedUser);

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );

      } catch (err) {
        console.error(err);
      }
    };

    fetchData();

  }, []);

  const handleProfileUpdated = (updated) => {
    const updatedUser = {
      ...user,
      ...updated,
      id: updated._id || user.id,
    };

    setUser(updatedUser);

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );
  };

  return (
    <div className="space-y-10">

      <ProfileHero
        user={user}
        onEdit={() => setOpenModal(true)}
      />

      <QuickStats report={report} />

      {/* Keyed so the card picks up username/visibility once the
          profile fetch lands (initial user is from localStorage). */}
      <ShareProfileCard
        key={`${user?.username || ""}-${Boolean(user?.profilePublic)}`}
        user={user}
        onUpdated={handleProfileUpdated}
      />

      <Achievements report={report} />

      <RecentActivity
        activity={activity}
      />

      <EditProfileModal
        open={openModal}
        onClose={() =>
          setOpenModal(false)
        }
        user={user}
        onProfileUpdated={
          handleProfileUpdated
        }
      />

    </div>
  );
};

export default ProfilePage;