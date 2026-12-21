import { useEffect, useState } from "react";
import Select from 'react-select';




const DynamicForm = ({ data, onSubmit, apiKey }) => {
    const [fields, setFields] = useState([]);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [currentStep, setCurrentStep] = useState(0);



    const isSingleQuestionFlow = String(data?.form_flow) !== "1";

    const currentField = fields[currentStep];

    useEffect(() => {
        setFields(data.payload);
        setFormData({});
        setErrors({});
        setCurrentStep(0);
    }, [data])


    const handleChange = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors(pv => {
            return { ...pv, [name]: '' }
        })
    };

    const handleCheckboxChange = (name, value) => {
        const values = formData[name] || [];

        if (values.includes(value)) {
            handleChange(
                name,
                values.filter((v) => v !== value)
            );
        } else {
            handleChange(name, [...values, value]);
        }
    };

    async function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;

            reader.readAsDataURL(file);
        });
    }

    const buttonClass = "rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white cursor-pointer transition-colors enabled:hover:bg-blue-700 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50";
    const optionClass = "flex items-center gap-2 rounded-lg border border-solid border-gray-200 px-3 py-2 cursor-pointer hover:bg-gray-50 has-checked:border-blue-400 has-checked:bg-blue-50 has-checked:text-blue-800 max-sm:gap-1 max-sm:px-1.5 max-sm:text-xs";

    const renderField = (field) => {
        const options = field.set_of_value?.[0]?.split("\n").filter(Boolean) || [];
        const inputClass = `w-full min-w-0 rounded-lg border border-solid bg-white px-3 py-2 text-sm placeholder:text-gray-400 transition-colors focus-within:outline-solid focus-within:outline-2 ${errors[field.field_name]
            ? "border-red-400 focus-within:outline-red-100"
            : "border-gray-200 hover:border-gray-300 focus-within:border-blue-500 focus-within:outline-blue-100"
            }`;
        const selectClasses = {
            container: () => "relative [&>span]:sr-only",
            control: () => `${inputClass} flex items-center gap-1`,
            valueContainer: () => "relative flex flex-1 flex-wrap items-center gap-1 min-w-0",
            input: () => "min-w-1 flex-1",
            singleValue: () => "absolute max-w-full truncate",
            placeholder: () => "absolute text-gray-400",
            indicatorsContainer: () => "flex items-center gap-1 text-gray-500 cursor-pointer [&_svg]:fill-current",
            menu: () => "absolute z-10 w-full my-1 rounded-lg border border-solid border-gray-200 bg-white p-1 shadow-lg",
            menuList: () => "max-h-36 overflow-y-auto",
            option: ({ isSelected, isFocused }) => `cursor-pointer rounded-md px-3 py-2 ${isSelected ? "bg-blue-600 text-white" : isFocused ? "bg-blue-50 text-blue-800" : ""}`,
            multiValue: () => "flex items-center max-w-full rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-800",
            multiValueLabel: () => "truncate",
            multiValueRemove: () => "ml-1 cursor-pointer hover:text-red-600 [&_svg]:fill-current",
            noOptionsMessage: () => "py-2 text-gray-500",
        };

        switch (field.type) {
            case "text":
            case "number":
            case "date":
            case "time":
            case "date-time":
                return (
                    <input
                        type={field.type === "date-time" ? "datetime-local" : field.type}
                        className={inputClass}
                        placeholder={field.placeholder}
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(field.field_name, e.target.value)
                        }
                    />
                );

            case "file":
                return (
                    <input
                        type="file"
                        className={`${inputClass} truncate cursor-pointer file:mr-2 file:rounded-md file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-medium file:text-blue-700 file:cursor-pointer hover:file:bg-blue-100`}
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            handleChange(field.field_name, file);

                            // if (!file) return;
                            // const reader = new FileReader();
                            // reader.onload = () => {
                            //     const base64 = reader.result;
                            // };

                            // reader.readAsDataURL(file);
                        }

                        }
                    />
                );

            case "select":
                return (
                    <Select
                        options={[
                            { label: "Select", value: "" },
                            ...options.map((option) => ({
                                label: option,
                                value: option,
                            })),
                        ]}
                        value={
                            formData[field.field_name]
                                ? {
                                    label: formData[field.field_name],
                                    value: formData[field.field_name],
                                }
                                : { label: "Select", value: "" }
                        }
                        onChange={(selectedOption) =>
                            handleChange(field.field_name, selectedOption?.value || "")
                        }
                        unstyled
                        classNames={selectClasses}
                    />


                );

            case "multi-select":
                return (
                    <Select
                        isMulti
                        unstyled
                        classNames={selectClasses}
                        options={options.map((option) => ({
                            label: option,
                            value: option,
                        }))}
                        value={
                            (formData[field.field_name] || []).map((value) => ({
                                label: value,
                                value,
                            }))
                        }
                        onChange={(selectedOptions) =>
                            handleChange(
                                field.field_name,
                                selectedOptions
                                    ? selectedOptions.map((item) => item.value)
                                    : []
                            )
                        }
                    />
                );

            case "radio":
                return (
                    <div className="flex flex-wrap gap-2">
                        {options.map((option) => (
                            <label
                                key={option}
                                className={optionClass}
                            >
                                <input
                                    type="radio"
                                    className="size-4 shrink-0 cursor-pointer accent-blue-600"
                                    name={field.field_name}
                                    value={option}
                                    checked={
                                        formData[field.field_name] === option
                                    }
                                    onChange={() =>
                                        handleChange(
                                            field.field_name,
                                            option
                                        )
                                    }
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            case "checkbox":
                return (
                    <div className="flex flex-wrap gap-2">
                        {options.map((option) => (
                            <label
                                key={option}
                                className={optionClass}
                            >
                                <input
                                    type="checkbox"
                                    className="size-4 shrink-0 cursor-pointer accent-blue-600"
                                    checked={
                                        formData[field.field_name]?.includes(
                                            option
                                        ) || false
                                    }
                                    onChange={() =>
                                        handleCheckboxChange(
                                            field.field_name,
                                            option
                                        )
                                    }
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            default:
                return <p>Unsupported field type</p>;
        }
    };

    const validateFields = (fieldsToValidate) => {
        const validationErrors = {};

        fieldsToValidate.forEach((field) => {
            const value = formData[field.field_name];

            // Required validation
            if (field.is_required === "yes") {
                const isEmpty =
                    value === undefined ||
                    value === null ||
                    value === "" ||
                    (Array.isArray(value) &&
                        value.length === 0) ||
                    (
                        !(value instanceof File) &&
                        typeof value === "object" &&
                        value !== null &&
                        Object.keys(value).length === 0
                    );

                if (isEmpty) {
                    validationErrors[field.field_name] =
                        `${field.field_label} is required`;

                    return;
                }
            }

            // Skip other validations for empty optional fields
            if (value === undefined || value === null || value === "") {
                return;
            }

            // Text / Number length validation
            if (field.type === "text" || field.type === "number") {
                const len = String(value).length;

                const errType = field.type === "text"
                    ? "characters"
                    : "digits";

                if (field.min_len && len < Number(field.min_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must be at least ${field.min_len} ${errType}`;
                }
                else if (field.max_len && len > Number(field.max_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must not exceed ${field.max_len} ${errType}`;
                }
            }

            // Date validation
            if (field.type === "date") {
                const selectedDate = new Date(value);

                if (field.min_date) {
                    const minDate = new Date(field.min_date);

                    if (selectedDate < minDate) {
                        validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_date}`;
                    }
                }

                if (field.max_date) {
                    const maxDate = new Date(field.max_date);

                    if (selectedDate > maxDate) {
                        validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_date}`;
                    }
                }
            }

            // Time validation
            if (field.type === "time") {
                if (field.min_time && value < field.min_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_time}`;
                }

                if (field.max_time && value > field.max_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_time}`;
                }
            }

            // File validation
            if (field.type === "file") {
                if (!(value instanceof File)) {
                    validationErrors[field.field_name] = `${field.field_label} is not a valid file`;

                    return;
                }

                const extension = value.name
                    .split(".")
                    .pop()
                    .toLowerCase();

                const mimeType = value.type.toLowerCase();

                const sizeKB = value.size / 1024;

                // File type validation
                if (field.file_type) {
                    const allowedTypes = field.file_type
                        .split(",")
                        .map((type) =>
                            type.trim().toLowerCase()
                        );

                    const normalizedExtension = extension === "jpeg"
                        ? "jpg"
                        : extension;

                    const isAllowed = allowedTypes.includes(normalizedExtension) || allowedTypes.includes(extension) || allowedTypes.includes(mimeType);

                    if (!isAllowed) {
                        validationErrors[field.field_name] = `${field.field_label} must be one of: ${allowedTypes.join(", ")}`;

                        return;
                    }
                }

                // File size validation
                if (field.file_size) {
                    const maxSizeKB = Number(field.file_size);

                    if (sizeKB > maxSizeKB) {
                        validationErrors[field.field_name] = `${field.field_label} must not exceed ${maxSizeKB} KB`;

                        return;
                    }
                }
            }
        });

        return validationErrors;
    };

    const submitForm = async () => {
        try {
            setLoading(true);

            const payload = {
                ...formData,
            };

            // Convert files to base64
            for (const field of fields) {
                if (field.type === "file" && payload[field.field_name] instanceof File) {
                    const file = payload[field.field_name];

                    const ext = file.name.split(".").pop();

                    payload[field.field_name] = await fileToBase64(file);

                    payload[`${field.field_name}_name`] = file.name;

                    payload[`${field.field_name}_mimetype`] = file.type;

                    payload[`${field.field_name}_ext`] = ext;
                }
            }

            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/call-hook`;

            const req = await fetch(URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    apiKey,
                    hookId: data?._id,
                    result: payload,
                }),
            });

            const res = await req.json();

            if (!req.ok || res.err) {
                return alert(
                    res.err ||
                    res.message ||
                    "Webhook submission failed"
                );
            }

            onSubmit({
                msg: "Form Successfully Submitted",
                payload,
            });

        } catch (err) {
            console.error("Form submission error:", err);

            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = {};
        fields.forEach((field) => {
            const value = formData[field.field_name];

            if (field.is_required === "yes") {
                const isEmpty = value === undefined || value === null || value === "" ||
                    (Array.isArray(value) && value.length === 0) ||
                    (value instanceof File === false && typeof value === "object" && value !== null && Object.keys(value).length === 0);

                if (isEmpty) {
                    validationErrors[field.field_name] = `${field.field_label} is required`;
                    return;
                }
            }

            // Skip other validations if value is empty
            if (value === undefined || value === null || value === "") {
                return;
            }

            // Text / Number Length Validation
            if (field.type === "text" || field.type === "number") {
                const len = String(value).length;
                let errType = (field.type === "text") ? "characters" : "digit";

                if (field.min_len && len < Number(field.min_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must be at least ${field.min_len} ${errType}`;
                } else if (field.max_len && len > Number(field.max_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must not exceed ${field.max_len} ${errType}`;
                }
            }

            // Date Validation
            if (field.type === "date") {
                const selectedDate = new Date(value);

                if (field.min_date) {
                    const minDate = new Date(field.min_date);

                    if (selectedDate < minDate) {
                        validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_date}`;
                    }
                }

                if (field.max_date) {
                    const maxDate = new Date(field.max_date);

                    if (selectedDate > maxDate) {
                        validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_date}`;
                    }
                }
            }

            // Time Validation (expects HH:mm)
            if (field.type === "time") {
                if (field.min_time && value < field.min_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_time}`;
                }

                if (field.max_time && value > field.max_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_time}`;
                }
            }

            // File Validation
            if (field.type === "file") {
                if (!(value instanceof File)) {
                    validationErrors[field.field_name] = `${field.field_label} is not a valid file`;
                    return;
                }

                const extension = value.name.split(".").pop().toLowerCase();
                const mimeType = value.type.toLowerCase();
                const sizeKB = value.size / 1024;

                // Validate file type
                if (field.file_type) {
                    const allowedTypes = field.file_type.split(",").map(t => t.trim().toLowerCase());

                    // jpg and jpeg should be treated as same
                    const normalizedExtension = extension === "jpeg" ? "jpg" : extension;

                    const isAllowed =
                        allowedTypes.includes(normalizedExtension) ||
                        allowedTypes.includes(extension) ||
                        allowedTypes.includes(mimeType);

                    if (!isAllowed) {
                        validationErrors[field.field_name] = `${field.field_label} must be one of: ${allowedTypes.join(", ")}`;
                        return;
                    }
                }

                // Validate file size
                if (field.file_size) {
                    const maxSizeKB = Number(field.file_size);

                    if (sizeKB > maxSizeKB) {
                        validationErrors[field.field_name] = `${field.field_label} must not exceed ${maxSizeKB} KB`;
                        return;
                    }
                }
            }
        });

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        try {
            setLoading(true);

            const payload = { ...formData };
            for (const field of fields) {
                if (field.type === "file" && payload[field.field_name] instanceof File) {
                    const file = payload[field.field_name];
                    let ext = file.name.split(".")
                    ext = ext[ext.length - 1];

                    payload[field.field_name] = await fileToBase64(file);
                    payload[`${field.field_name}_name`] = file.name;
                    payload[`${field.field_name}_mimetype`] = file.type;
                    payload[`${field.field_name}_ext`] = ext;
                }
            }

            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/call-hook`;
            const req = await fetch(URL, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    apiKey,
                    hookId: data?._id,
                    result: payload
                })
            })
            const res = await req.json();
            if (req.status !== 200 || res.err) {
                return alert(res.err);
            }

            onSubmit({
                msg: "Form Successfully Submited",
                payload
            })
            return;

        } catch (err) {
            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // Question-by-question next button
    const handleNext = async () => {
        if (!currentField) return;

        const validationErrors = validateFields([currentField]);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});

        // Last question
        if (currentStep === fields.length - 1) {
            await submitForm();
            return;
        }

        setCurrentStep((prev) => prev + 1);
    };

    const handlePrevious = () => {
        if (currentStep <= 0) return;

        setErrors({});

        setCurrentStep((prev) => prev - 1);
    };

    if (fields?.length < 1) {
        return;
    }

    const renderFormField = (field) => (
        <div key={field._id} className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-gray-800">
                {field.field_label}
                {field.is_required === "yes" && (
                    <span className="ml-1 text-red-500">*</span>
                )}
            </label>

            {renderField(field)}

            {errors[field.field_name] && (
                <span role="alert" className="block text-xs text-red-600">
                    {errors[field.field_name]}
                </span>
            )}
        </div>
    );

    return (
        <form
            onSubmit={
                isSingleQuestionFlow
                    ? (e) => e.preventDefault()
                    : handleSubmit
            }
            className="w-full space-y-4 rounded-2xl border border-solid border-gray-200 bg-white p-4 text-[13px] text-gray-700 shadow-sm max-sm:space-y-3 max-sm:p-3"
        >
            {/* Full Form */}
            {!isSingleQuestionFlow && (
                <>
                    {fields?.map(renderFormField)}

                    <button
                        className={`${buttonClass} w-full`}
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Submitting..." : "Submit"}
                    </button>
                </>
            )}

            {/* Question by Question */}
            {isSingleQuestionFlow && currentField && (
                <>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-medium">
                            <span className="text-gray-500">
                                Question {currentStep + 1} of {fields.length}
                            </span>
                            <span className="text-blue-600">
                                {Math.round(((currentStep + 1) / fields.length) * 100)}%
                            </span>
                        </div>

                        <progress
                            aria-label="Form progress"
                            value={currentStep + 1}
                            max={fields.length}
                            className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-gray-100 [&::-webkit-progress-bar]:bg-gray-100 [&::-webkit-progress-value]:bg-blue-600 [&::-moz-progress-bar]:bg-blue-600"
                        />
                    </div>

                    {renderFormField(currentField)}

                    <div className="flex flex-wrap justify-between items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePrevious}
                            disabled={currentStep === 0 || loading}
                            className="rounded-lg border border-solid border-gray-200 px-4 py-2 text-sm font-medium cursor-pointer transition-colors enabled:hover:bg-gray-50 focus-visible:outline-blue-600 disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            disabled={loading}
                            className={buttonClass}
                        >
                            {loading
                                ? "Submitting..."
                                : currentStep === fields.length - 1
                                    ? "Submit"
                                    : "Next"}
                        </button>
                    </div>
                </>
            )}
        </form>
    );
};

export default DynamicForm;
