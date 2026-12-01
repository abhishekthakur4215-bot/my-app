"use client";

import { categories } from "./pledgeData";
import { usePledge } from "./PledgeContext";

export default function BasicInformationSection() {
  const {
    category,
    setCategory,
    errors,
    clearError,
  } = usePledge();

  return (
    <section className="ux4g-card ux4g-o-hidden ux4g-card-solid ux4g-card-vertical new-pledge-form-card">
      <div className="new-pledge-section-header">
        <h2>Basic Information</h2>
      </div>

      <div className="new-pledge-form-field">
        <label htmlFor="pledgeCategory">
          Pledge Category{" "}
          <span className="new-pledge-required">*</span>
        </label>

        <p>Select appropriate developmental domain</p>

        <div className="ux4g-dropdown ux4g-dropdown-default ux4g-dropdown-selection ux4g-dropdown-single ux4g-dropdown-l new-pledge-category-dropdown">
          <select
            id="pledgeCategory"
            className="new-pledge-native-select"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              clearError("category");
            }}
          >
            <option value="">Select Theme</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {errors.category && (
          <p className="new-pledge-error">
            {errors.category}
          </p>
        )}
      </div>
    </section>
  );
}