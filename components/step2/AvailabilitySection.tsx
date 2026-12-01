
"use client";

import { useRef, useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { useStep2 } from "./Step2Context";

const noopSubscribe = () => () => {};
const getTodaySnapshot = () => new Date().toLocaleDateString("en-CA");
const getEmptySnapshot = () => "";

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const TimePicker = ({ value, onChange }: TimePickerProps) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selectedHour = value ? value.split(":")[0] : "00";
  const selectedMinute = value ? value.split(":")[1] : "00";

  // Dropdown ke bahar click karne par close hoga
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const hours = Array.from({ length: 24 }, (_, i) =>
    String(i).padStart(2, "0")
  );

  const minutes = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, "0")
  );

  return (
    <div className="custom-time-wrapper" ref={wrapperRef}>
      <input
        type="text"
        className="custom-time-input"
        value={value || ""}
        placeholder="HH:MM"
        readOnly
        onClick={() => setOpen((prev) => !prev)}
      />

      {/* Clock Icon */}
      <Clock
        className="custom-time-icon"
        size={18}
        onClick={() => setOpen((prev) => !prev)}
      />

      {open && (
        <div className="custom-time-dropdown">
          <div className="custom-time-column">
            {hours.map((hour) => (
              <div
                key={hour}
                className={`custom-time-option ${
                  selectedHour === hour ? "selected" : ""
                }`}
                onClick={() =>
                  onChange(`${hour}:${selectedMinute}`)
                }
              >
                {hour}
              </div>
            ))}
          </div>

          <div className="custom-time-column">
            {minutes.map((minute) => (
              <div
                key={minute}
                className={`custom-time-option ${
                  selectedMinute === minute ? "selected" : ""
                }`}
                onClick={() =>
                  onChange(`${selectedHour}:${minute}`)
                }
              >
                {minute}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const AvailabilitySection = () => {
  const {
    data,
    errors,
    setField,
    clearError,
    handleAvailabilityChange,
  } = useStep2();

  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  // Current date in YYYY-MM-DD format (client-only to allow static prerender)
const [today, setToday] = useState("");

useEffect(() => {
  const currentDate = new Date();
  const formattedDate = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, "0"),
    String(currentDate.getDate()).padStart(2, "0"),
  ].join("-");

  setToday(formattedDate);
}, []);

  return (
    <section className="step2-card">
      <h2>Availability & Duration</h2>
      <div className="step2-divider" />

      <div className="step2-field">
        <label>
          Pledge Availability <span className="step2-required">*</span>
        </label>

        <div className="step2-radio-group">
          <label className="step2-radio-option">
            <input
              type="radio"
              name="availability"
              value="fixed"
              checked={data.availability === "fixed"}
              onChange={(e) =>
                handleAvailabilityChange(e.target.value)
              }
            />
            <span>Fixed Duration</span>
          </label>

          <label className="step2-radio-option">
            <input
              type="radio"
              name="availability"
              value="evergreen"
              checked={data.availability === "evergreen"}
              onChange={(e) =>
                handleAvailabilityChange(e.target.value)
              }
            />
            <span>Evergreen (Always Open)</span>
          </label>
        </div>
      </div>

      {data.availability === "fixed" && (
        <div className="step2-grid">

          {/* Start Date */}
          <div className="step2-field">
            <label>
              Start Date <span className="step2-required">*</span>
            </label>

            <input
              ref={startDateRef}
              type="date"
              min={today}
              value={data.startDate}
              onClick={() => startDateRef.current?.showPicker()}
              onChange={(e) => {
                setField("startDate", e.target.value);
                clearError("startDate");
                clearError("endDate");
              }}
            />

            {errors.startDate && (
              <p className="step2-error">{errors.startDate}</p>
            )}
          </div>

          {/* Start Time */}
          <div className="step2-field">
            <label>
              Start Time <span className="step2-optional">(Optional)</span>
            </label>

            <TimePicker
              value={data.startTime}
              onChange={(value) => setField("startTime", value)}
            />
          </div>

          {/* End Date */}
          <div className="step2-field">
            <label>
              End Date <span className="step2-required">*</span>
            </label>

            <input
              ref={endDateRef}
              type="date"
              min={data.startDate || today}
              value={data.endDate}
              onClick={() => endDateRef.current?.showPicker()}
              onChange={(e) => {
                setField("endDate", e.target.value);
                clearError("endDate");
              }}
            />

            {errors.endDate && (
              <p className="step2-error">{errors.endDate}</p>
            )}
          </div>

          {/* End Time */}
          <div className="step2-field">
            <label>
              End Time <span className="step2-optional">(Optional)</span>
            </label>

            <TimePicker
              value={data.endTime}
              onChange={(value) => setField("endTime", value)}
            />
          </div>

        </div>
      )}
    </section>
  );
};

export default AvailabilitySection;
