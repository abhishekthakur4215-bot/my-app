
"use client";

import { useRef, type ChangeEvent } from "react";
import { X } from "lucide-react";
import { usePledge } from "../createnewpledge/PledgeContext";

const Step2Banner = () => {
  const { bannerImage, setBannerImage } = usePledge();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBannerUpload = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Image size should not exceed 1MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBannerImage(reader.result);
      }
    };
    reader.readAsDataURL(file);

    e.target.value = "";
  };

  const handleRemoveBanner = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setBannerImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div
      className={`step2-banner${bannerImage ? " has-image" : ""}`}
      onClick={() => fileInputRef.current?.click()}
      style={{ cursor: "pointer" }}
    >
      {bannerImage && (
        <img
          src={bannerImage}
          alt="Pledge banner preview"
          className="step2-banner-img"
        />
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleBannerUpload}
        hidden
      />

      {bannerImage && (
        <button
          type="button"
          className="step2-banner-remove"
          onClick={handleRemoveBanner}
          aria-label="Remove banner image"
        >
          <X size={18} />
        </button>
      )}

      <div className="step2-banner-camera">
        <img
          alt=""
          className="h-6 w-6"
          aria-hidden="true"
          src="data:image/svg+xml,%3csvg%20preserveAspectRatio='none'%20overflow='visible'%20style='display:%20block;'%20width='24'%20height='24'%20viewBox='0%200%2024%2024'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M21%206H17.83L16%204H10V6H15.12L16.95%208H21V20H5V11H3V20C3%2021.1%203.9%2022%205%2022H21C22.1%2022%2023%2021.1%2023%2020V8C23%206.9%2022.1%206%2021%206ZM8%2014C8%2016.76%2010.24%2019%2013%2019C15.76%2019%2018%2016.76%2018%2014C18%2011.24%2015.76%209%2013%209C10.24%209%208%2011.24%208%2014ZM13%2011C14.65%2011%2016%2012.35%2016%2014C16%2015.65%2014.65%2017%2013%2017C11.35%2017%2010%2015.65%2010%2014C10%2012.35%2011.35%2011%2013%2011ZM5%206H8V4H5V1H3V4H0V6H3V9H5V6Z'%20fill='white'/%3e%3c/svg%3e"
        />
      </div>

      {!bannerImage && (
        <h2>Upload Image | Max 1MB</h2>
      )}
    </div>
  );
};

export default Step2Banner;
