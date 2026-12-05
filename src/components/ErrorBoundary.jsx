import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="sp-error-boundary">
          <div className="sp-empty-state" style={{ maxWidth: 460 }}>
            <h3>Something went wrong</h3>
            <p>
              Music Galaxy encountered an unexpected display error. Reload to
              restore your session.
            </p>
            <button
              type="button"
              className="sp-pill-btn sp-pill-green"
              onClick={() => window.location.reload()}
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
