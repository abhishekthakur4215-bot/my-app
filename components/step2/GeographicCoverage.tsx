
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, ChevronDown, Check } from "lucide-react";

import { states, districts } from "./step2Data";
import { useStep2 } from "./Step2Context";

const GeographicCoverage = () => {
  const {
    data,
    errors,
    handleCoverageChange,
    handleStateChange,
    setField,
  } = useStep2();

  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);
  const [districtDropdownOpen, setDistrictDropdownOpen] = useState(false);

  const stateWrapperRef = useRef<HTMLDivElement>(null);
  const districtWrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        stateWrapperRef.current &&
        !stateWrapperRef.current.contains(target)
      ) {
        setStateDropdownOpen(false);
      }

      if (
        districtWrapperRef.current &&
        !districtWrapperRef.current.contains(target)
      ) {
        setDistrictDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Get all districts according to selected states
  // States and their districts will be sorted alphabetically
  const availableDistricts = useMemo(() => {
    return [...data.selectedState]
      .sort((a, b) => a.localeCompare(b))
      .flatMap((state) =>
        (districts[state] || [])
          .slice()
          .sort((a, b) => a.localeCompare(b))
          .map((district) => ({
            name: district,
            state: state,
          }))
      );
  }, [data.selectedState]);

  // Toggle district selection
  const handleDistrictChange = (
    district: string,
    state: string
  ) => {
    const districtValue = `${district} (${state})`;

    const isSelected =
      data.selectedDistrict.includes(districtValue);

    const updatedDistricts = isSelected
      ? data.selectedDistrict.filter(
          (item) => item !== districtValue
        )
      : [...data.selectedDistrict, districtValue];

    setField("selectedDistrict", updatedDistricts);
  };

  // Remove selected district
  const removeDistrict = (district: string) => {
    setField(
      "selectedDistrict",
      data.selectedDistrict.filter(
        (item) => item !== district
      )
    );
  };

  // Remove selected state
  const removeState = (state: string) => {
    handleStateChange(state);
  };

  return (
    <section className="step2-card">
      <h2>Geographic Coverage</h2>

      <div className="step2-divider" />

      <div className="step2-radio-group step2-coverage-radio">

        <label className="step2-radio-option">
          <input
            type="radio"
            name="coverage"
            value="panIndia"
            checked={data.coverage === "panIndia"}
            onChange={() => handleCoverageChange("panIndia")}
          />
          <span>Pan India</span>
        </label>

        <label className="step2-radio-option">
          <input
            type="radio"
            name="coverage"
            value="selected"
            checked={data.coverage === "selected"}
            onChange={() => handleCoverageChange("selected")}
          />
          <span>Selected Locations</span>
        </label>

      </div>

      {data.coverage === "selected" && (
        <div className="step2-grid">

          {/* STATE MULTISELECT */}

          <div className="step2-field">
            <label>
              Select State / UT{" "}
              <span className="step2-required">*</span>
            </label>

            <div
              className="state-multiselect-wrapper"
              ref={stateWrapperRef}
            >
              <div
                className={`state-multiselect-input ${
                  stateDropdownOpen ? "active" : ""
                }`}
                onClick={() =>
                  setStateDropdownOpen((prev) => !prev)
                }
              >
                <div className="state-selected-chips">

                  {data.selectedState.length > 0 ? (
                    data.selectedState.map((state) => (
                      <span
                        className="state-chip"
                        key={state}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {state}

                        <button
                          type="button"
                          className="state-chip-remove"
                          aria-label={`Remove ${state}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeState(state);
                          }}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="state-placeholder">
                      Select State / UT
                    </span>
                  )}

                </div>

                <ChevronDown
                  size={18}
                  className={`state-dropdown-icon ${
                    stateDropdownOpen ? "rotated" : ""
                  }`}
                />
              </div>

              {stateDropdownOpen && (
                <div className="state-multiselect-dropdown">

                  {states.map((state) => {
                    const isSelected =
                      data.selectedState.includes(state);

                    return (
                      <div
                        key={state}
                        className={`state-dropdown-option ${
                          isSelected ? "selected" : ""
                        }`}
                        onClick={() => handleStateChange(state)}
                      >
                        <span className="state-checkbox">
                          {isSelected && <Check size={14} />}
                        </span>

                        <span>{state}</span>
                      </div>
                    );
                  })}

                </div>
              )}
            </div>

            {errors.selectedState && (
              <p className="step2-error">
                {errors.selectedState}
              </p>
            )}
          </div>

          {/* DISTRICT MULTISELECT */}

          <div className="step2-field">
            <label>
              Select District{" "}
              <span className="step2-optional">(Optional)</span>
            </label>

            <div
              className="state-multiselect-wrapper"
              ref={districtWrapperRef}
            >
              <div
                className={`state-multiselect-input ${
                  districtDropdownOpen ? "active" : ""
                } ${
                  data.selectedState.length === 0
                    ? "disabled"
                    : ""
                }`}
                onClick={() => {
                  if (data.selectedState.length > 0) {
                    setDistrictDropdownOpen((prev) => !prev);
                  }
                }}
              >
                <div className="state-selected-chips">

                  {data.selectedDistrict.length > 0 ? (
                    data.selectedDistrict.map((district) => (
                      <span
                        className="state-chip"
                        key={district}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {district}

                        <button
                          type="button"
                          className="state-chip-remove"
                          aria-label={`Remove ${district}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeDistrict(district);
                          }}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="state-placeholder">
                      {data.selectedState.length > 0
                        ? "Select District"
                        : "Select a state first"}
                    </span>
                  )}

                </div>

                <ChevronDown
                  size={18}
                  className={`state-dropdown-icon ${
                    districtDropdownOpen ? "rotated" : ""
                  }`}
                />
              </div>

              {districtDropdownOpen && (
                <div className="state-multiselect-dropdown">

                  {availableDistricts.map(({ name, state }) => {
                    const districtValue = `${name} (${state})`;

                    const isSelected =
                      data.selectedDistrict.includes(districtValue);

                    return (
                      <div
                        key={districtValue}
                        className={`state-dropdown-option ${
                          isSelected ? "selected" : ""
                        }`}
                        onClick={() =>
                          handleDistrictChange(name, state)
                        }
                      >
                        <span className="state-checkbox">
                          {isSelected && <Check size={14} />}
                        </span>

                        <span>
                          {name} ({state})
                        </span>
                      </div>
                    );
                  })}

                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </section>
  );
};

export default GeographicCoverage;
