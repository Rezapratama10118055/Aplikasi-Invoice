import React, { useState } from "react";
import AddCustomer from "../components/AddCustomer";
import CustomerTable from "../components/CustomerTable";

function Customers() {
  const [refresh, setRefresh] = useState(false);

  const handleAdded = () => {
    // toggle refresh supaya table update
    setRefresh(prev => !prev);
  };

  return (
    <div>
      <AddCustomer onAdded={handleAdded} />
      <CustomerTable refresh={refresh} />
    </div>
  );
}

export default Customers;

