// src/pages/HomePage/HomePage.tsx
import { useState, type FC } from "react";
import { Button } from "@components/ui/Button/Button";
import styles from "./HomePage.module.css";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const HomePage: FC = () => {
  const [count, setCount] = useState(0);
  const [variant, setVariant] = useState<Variant>("primary");
  const [size, setSize] = useState<Size>("md");
  const [loading, setLoading] = useState(false);
  const [fullWidth, setFullWidth] = useState(false);
  const [disabled, setDisabled] = useState(false);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Vite + React</h1>

      <section className={styles.controls}>
        <label>
          Variant:&nbsp;
          <select
            value={variant}
            onChange={(e) => setVariant(e.target.value as Variant)}
          >
            <option value="primary">primary</option>
            <option value="secondary">secondary</option>
            <option value="ghost">ghost</option>
            <option value="danger">danger</option>
          </select>
        </label>

        <label>
          Size:&nbsp;
          <select
            value={size}
            onChange={(e) => setSize(e.target.value as Size)}
          >
            <option value="sm">sm</option>
            <option value="md">md</option>
            <option value="lg">lg</option>
          </select>
        </label>

        <label>
          <input
            type="checkbox"
            checked={loading}
            onChange={(e) => setLoading(e.target.checked)}
          />
          &nbsp;loading
        </label>

        <label>
          <input
            type="checkbox"
            checked={fullWidth}
            onChange={(e) => setFullWidth(e.target.checked)}
          />
          &nbsp;fullWidth
        </label>

        <label>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(e) => setDisabled(e.target.checked)}
          />
          &nbsp;disabled
        </label>
      </section>

      <div className={styles.card}>
        <Button
          variant={variant}
          size={size}
          loading={loading}
          fullWidth={fullWidth}
          disabled={disabled}
          onClick={() => setCount((c) => c + 1)}
        >
          count is {count}
        </Button>

        <div className={styles.actions}>
          <Button variant="secondary" size="sm" onClick={() => setCount(0)}>
            reset
          </Button>
          <Button
            variant="ghost"
            onClick={() => setLoading((v) => !v)}
            aria-label="toggle loading"
          >
            toggle loading
          </Button>
          <Button
            variant="danger"
            onClick={() => setDisabled((v) => !v)}
            aria-label="toggle disabled"
          >
            toggle disabled
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
