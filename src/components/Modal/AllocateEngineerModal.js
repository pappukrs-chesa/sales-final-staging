import React, { useState, useEffect } from "react";
import { Modal, Select, Button } from "antd";
import axios from "axios";
import toast from "react-hot-toast";
import { BASE_URL } from '../../config/apiConfig';

const AllocateEngineerModal = ({ visible, onClose, record, onSuccess }) => {
  const [engineers, setEngineers] = useState([]);
  const [engineersBySource, setEngineersBySource] = useState({});
  const [selectedEngineer, setSelectedEngineer] = useState(null);
  const [loading, setLoading] = useState(false);

  // 1️⃣ Load technicians when modal opens
  useEffect(() => {
    if (visible) {
      const stored = sessionStorage.getItem("technicians");

      if (stored) {
        loadEngineers(JSON.parse(stored));
      } else {
        fetchTechnicians();
      }
    } else {
      setEngineers([]);
      setEngineersBySource({});
      setSelectedEngineer(null);
    }
  }, [visible]);

  // 2️⃣ Fetch technicians from API
  const fetchTechnicians = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get_technicians`);
      const result = await response.json();

      if (result?.value) {
        // Save only technicians with source === service call's DB
        const source = record?.source || "cdcsl";

        const filtered = result.value.filter(
          (tech) => tech.source === source
        );

        sessionStorage.setItem("technicians", JSON.stringify(filtered));
        loadEngineers(filtered);
      }
    } catch (err) {
      console.error("Error fetching technicians:", err);
      toast.error("Failed to load technicians");
    }
  };

  // 3️⃣ Convert technicians into engineer list for dropdown
  const loadEngineers = (engineerList) => {
    try {
      const engineersMap = new Map();

      engineerList.forEach((eng) => {
        if (eng.FirstName && eng.LastName) {
          const fullName = `${eng.FirstName} ${eng.LastName}`.trim();

          if (!engineersMap.has(fullName)) {
            engineersMap.set(fullName, {
              ...eng,
              sources: [eng.source],
            });
          } else {
            const existing = engineersMap.get(fullName);
            if (!existing.sources.includes(eng.source)) {
              existing.sources.push(eng.source);
            }
          }
        }
      });

      const uniqueEngineers = Array.from(engineersMap.values());

      const sourceMap = {};
      uniqueEngineers.forEach((eng) => {
        const fullName = `${eng.FirstName} ${eng.LastName}`.trim();
        sourceMap[fullName] = eng.sources;
      });

      setEngineers(uniqueEngineers);
      setEngineersBySource(sourceMap);
    } catch (error) {
      console.error("Error loading engineers", error);
      toast.error("Failed to load engineers");
    }
  };

  const handleAllocate = async () => {
    if (!selectedEngineer) {
      toast.error("Please select an engineer");
      return;
    }

    const serviceCallSource = record.source;
    const engineerSources = engineersBySource[selectedEngineer] || [];

    if (!engineerSources.includes(serviceCallSource)) {
      toast.error(
        `Engineer not available in ${serviceCallSource}. Available in: ${engineerSources.join(", ")}`
      );
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Allocating engineer...");

    try {
      const response = await axios.post(
        `${BASE_URL}/allocate_engineer`,
        {
          engineerNameFromSAP: selectedEngineer,
          serviceCallId: record.ServiceCallID,
          selectedDB: serviceCallSource,
        }
      );

      if (response.data.success) {
        toast.success("Engineer allocated successfully!", { id: toastId });
        onSuccess?.();
        onClose();
      } else {
        toast.error("Failed to allocate engineer", { id: toastId });
      }
    } catch (error) {
      console.error("Error allocating engineer:", error);
      toast.error(error.response?.data?.error || "Failed to allocate engineer", {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Allocate Engineer"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>Cancel</Button>,
        <Button key="allocate" type="primary" loading={loading} onClick={handleAllocate}>
          Allocate
        </Button>,
      ]}
    >
      <div style={{ marginBottom: "16px" }}>
        <p><strong>Service Call ID:</strong> {record?.ServiceID}</p>
        <p><strong>Customer:</strong> {record?.Name}</p>
      </div>

      <Select
        showSearch
        style={{ width: "100%" }}
        placeholder="Select an engineer"
        value={selectedEngineer}
        onChange={setSelectedEngineer}
      >
        {engineers.map((eng) => {
          const fullName = `${eng.FirstName} ${eng.LastName}`.trim();
          return (
            <Select.Option key={eng.EmployeeID} value={fullName}>
              {fullName} ({eng.MobilePhone})
            </Select.Option>
          );
        })}
      </Select>
    </Modal>
  );
};

export default AllocateEngineerModal;
