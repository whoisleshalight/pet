import { useEffect, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import styles from "./Select.module.scss";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id: string;
  name: string;
  labelledBy: string;
  placeholder: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

export function Select({ id, name, labelledBy, placeholder, options, value, onChange, required = false, className }: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasAttemptedValidation, setHasAttemptedValidation] = useState(false);
  const rootReference = useRef<HTMLDivElement>(null);
  const triggerReference = useRef<HTMLButtonElement>(null);
  const listReference = useRef<HTMLUListElement>(null);
  const searchReference = useRef({ text: "", lastTypedAt: 0 });
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = options[selectedIndex];
  const listId = `${id}-listbox`;
  const valueId = `${id}-value`;
  const errorId = `${id}-error`;
  const hasError = required && hasAttemptedValidation && value === "";
  const rootClassName = className ? `${styles.select} ${className}` : styles.select;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleOutsidePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootReference.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const list = listReference.current;
    const activeOption = list?.children.item(activeIndex);

    // Scroll the menu itself so keyboard navigation does not move the page.
    if (list && activeOption instanceof HTMLElement) {
      const optionTop = activeOption.offsetTop;
      const optionBottom = optionTop + activeOption.offsetHeight;

      if (optionTop < list.scrollTop) {
        list.scrollTop = optionTop;
      } else if (optionBottom > list.scrollTop + list.clientHeight) {
        list.scrollTop = optionBottom - list.clientHeight;
      }
    }
  }, [activeIndex, isOpen]);

  function openMenu(initialIndex = Math.max(selectedIndex, 0)) {
    searchReference.current = { text: "", lastTypedAt: 0 };
    setActiveIndex(initialIndex);
    setIsOpen(true);
  }

  function selectOption(option: SelectOption) {
    onChange(option.value);
    setIsOpen(false);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.nativeEvent.isComposing || options.length === 0) {
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (isOpen) {
          setActiveIndex((currentIndex) => Math.min(currentIndex + 1, options.length - 1));
        } else {
          openMenu();
        }
        return;
      case "ArrowUp":
        event.preventDefault();
        if (isOpen) {
          setActiveIndex((currentIndex) => Math.max(currentIndex - 1, 0));
        } else {
          openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1);
        }
        return;
      case "Home":
      case "End":
        event.preventDefault();
        openMenu(event.key === "Home" ? 0 : options.length - 1);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        if (isOpen) {
          const activeOption = options[activeIndex];
          if (activeOption) {
            selectOption(activeOption);
          }
        } else {
          openMenu();
        }
        return;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          event.stopPropagation();
          setIsOpen(false);
        }
        return;
      case "Tab":
        setIsOpen(false);
        return;
    }

    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    event.preventDefault();
    const typedAt = performance.now();
    const previousSearch = searchReference.current;
    const previousText = typedAt - previousSearch.lastTypedAt < 600 ? previousSearch.text : "";
    const searchText = `${previousText}${event.key.toLocaleLowerCase()}`;
    const isRepeatedCharacter = [...searchText].every((character) => character === searchText[0]);
    const searchQuery = isRepeatedCharacter ? searchText[0] : searchText;
    const startIndex = isOpen ? activeIndex : selectedIndex;

    searchReference.current = { text: searchText, lastTypedAt: typedAt };

    for (let offset = 1; offset <= options.length; offset += 1) {
      const optionIndex = (startIndex + offset) % options.length;
      const option = options[optionIndex];

      if (option.label.toLocaleLowerCase().startsWith(searchQuery)) {
        setActiveIndex(optionIndex);
        setIsOpen(true);
        return;
      }
    }
  }

  return (
    <div ref={rootReference} className={rootClassName} data-open={isOpen} onBlur={handleBlur}>
      <select
        className={styles.nativeSelect}
        name={name}
        value={value}
        required={required}
        disabled={options.length === 0}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => onChange(event.target.value)}
        onInvalid={(event) => {
          event.preventDefault();
          setHasAttemptedValidation(true);

          const nativeSelect = event.currentTarget;
          const firstInvalidControl = nativeSelect.form?.querySelector(":invalid");

          if (!firstInvalidControl || firstInvalidControl === nativeSelect) {
            triggerReference.current?.focus();
          }
        }}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        ref={triggerReference}
        id={id}
        type="button"
        className={styles.trigger}
        role="combobox"
        aria-labelledby={`${labelledBy} ${valueId}`}
        aria-controls={listId}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-required={required}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
        aria-activedescendant={isOpen ? `${id}-option-${activeIndex}` : undefined}
        disabled={options.length === 0}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleKeyDown}
      >
        <span id={valueId} className={selectedOption ? styles.value : styles.placeholder}>
          {selectedOption?.label ?? placeholder}
        </span>
        <svg className={styles.chevron} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      <ul
        ref={listReference}
        id={listId}
        className={styles.menu}
        role="listbox"
        aria-labelledby={labelledBy}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        {options.map((option, optionIndex) => (
          <li
            key={option.value}
            id={`${id}-option-${optionIndex}`}
            className={styles.option}
            role="option"
            aria-selected={value === option.value}
            data-active={activeIndex === optionIndex}
            onPointerMove={() => {
              setActiveIndex(optionIndex);
            }}
            onMouseDown={(event) => {
              event.preventDefault();
            }}
            onClick={() => {
              selectOption(option);
            }}
          >
            <span>{option.label}</span>
            <svg className={styles.checkmark} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
              <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </li>
        ))}
      </ul>
      {hasError && (
        <p id={errorId} className={styles.validationError} role="alert">
          Please choose an option.
        </p>
      )}
    </div>
  );
}
