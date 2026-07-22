import { Outlet } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
// import logo1 from "@/assets/images/logo4.png";
const AppLayout = () => {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

export default AppLayout;