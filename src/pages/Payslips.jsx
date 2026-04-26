import { useCallback, useState, useEffect } from "react";
import Loading from "../components/Loading";
import PayslipList from "../components/payslip/PayslipList";
import GeneratePayslipForm from "../components/payslip/GeneratePayslipForm";
import { useAuth } from "../context/AuthContext";
import api from "../../api/axios";
import toast from "react-hot-toast";

const Payslips = () => {
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  // 🔹 Fetch Payslips
  const fetchPaySlips = useCallback(async () => {
    try {
      setLoading(true);

      const res = await api.get("/payslips");

      console.log("PAYSLIPS 👉", res.data);

      setPayslips(res.data?.data || []);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.error || error?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 Fetch Employees (only for admin)
  const fetchEmployees = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const res = await api.get("/employees");

      console.log("EMPLOYEES 👉", res.data);

      // handle both possible structures
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];

      setEmployees(list.filter((e) => !e.isDeleted));
    } catch (error) {
      console.error(error);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchPaySlips();
  }, [fetchPaySlips]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  if (loading) return <Loading />;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        {/* HEADER */}
        <div>
          <h1 className="page-title">Payslips</h1>
          <p className="page-subtitle">
            {isAdmin
              ? "Generate and manage employee payslips"
              : "Your payslip history"}
          </p>
        </div>

        {/* GENERATE BUTTON */}
        {isAdmin && (
          <GeneratePayslipForm
            employees={employees}
            onSuccess={fetchPaySlips}
          />
        )}
      </div>

      {/* LIST */}
      <PayslipList payslips={payslips} isAdmin={isAdmin} />
    </div>
  );
};

export default Payslips;
