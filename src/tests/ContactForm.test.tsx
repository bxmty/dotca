// tests/ContactForm.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import ContactForm from "@/app/components/ContactForm";

// Mock router
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock fetch
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ success: true }),
  }),
) as jest.Mock;

describe("ContactForm Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("promises a reply within one business day", () => {
    render(<ContactForm />);

    expect(
      screen.getByText(/reach out within one business day/),
    ).toBeInTheDocument();
  });

  it("links to the /book redirect for self-serve scheduling", () => {
    render(<ContactForm />);

    const link = screen.getByTestId("contact-book-link");
    expect(link).toHaveAttribute("href", "/book");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("updates input values on change", async () => {
    render(<ContactForm />);
    const user = userEvent.setup();

    // Get form fields
    const nameInput = screen.getByLabelText(/Name/i);
    const emailInput = screen.getByLabelText(/Email/i);
    const phoneInput = screen.getByLabelText(/Phone/i);

    // Fill in the form
    await user.type(nameInput, "Test User");
    await user.type(emailInput, "test@example.com");
    await user.type(phoneInput, "123-456-7890");

    // Check input values (phone input is formatted by react-phone-input-2)
    expect(nameInput).toHaveValue("Test User");
    expect(emailInput).toHaveValue("test@example.com");
    // Phone input gets formatted, so we check that it contains the input digits
    expect(phoneInput).toHaveValue("+1 (123) 456-7890");
  });

  it("submits form data and shows success message", async () => {
    render(<ContactForm />);

    // Fill in the form
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: "123-456-7890" },
    });

    // Submit the form
    fireEvent.click(screen.getByTestId("contact-submit-button"));

    // Wait for fetch to be called
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          phone: "+1234567890",
          website: "",
          wantsBrief: false,
        }),
      });
    });

    // Check if success message is shown
    await waitFor(() => {
      expect(
        screen.getByText(
          "Thank you! Your consultation request has been submitted successfully.",
        ),
      ).toBeInTheDocument();
    });
  });

  it("shows error message when submission fails", async () => {
    // Mock fetch to return an error
    (global.fetch as jest.Mock).mockImplementationOnce(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        json: () =>
          Promise.resolve({
            error: "Server configuration error - missing API key",
          }),
      }),
    );

    render(<ContactForm />);

    // Fill in the form
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: "123-456-7890" },
    });

    // Submit the form
    fireEvent.click(screen.getByTestId("contact-submit-button"));

    // Check for specific error message that includes the server error
    await waitFor(() => {
      expect(
        screen.getByText(/Server configuration error - missing API key/),
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/^Error/);
    expect(
      screen.getByText("Server configuration error - missing API key"),
    ).toBeInTheDocument();
  });

  it("shows our copy, not the browser's, when the request never arrives", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    (global.fetch as jest.Mock).mockRejectedValueOnce(
      new TypeError("Failed to fetch"),
    );
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: "123-456-7890" },
    });
    fireEvent.click(screen.getByTestId("contact-submit-button"));

    expect(
      await screen.findByText("Failed to submit request. Please try again."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Failed to fetch/)).not.toBeInTheDocument();
  });

  it("shows success message and does not redirect when API returns a message", async () => {
    // Mock fetch to return success with a message
    (global.fetch as jest.Mock).mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            message:
              "Your information has already been submitted. We will contact you soon.",
          }),
      }),
    );

    render(<ContactForm />);

    // Fill in the form
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: "123-456-7890" },
    });

    // Submit the form
    fireEvent.click(screen.getByTestId("contact-submit-button"));

    // Check for success message
    await waitFor(() => {
      expect(
        screen.getByText(
          "Your information has already been submitted. We will contact you soon.",
        ),
      ).toBeInTheDocument();
    });

    // Router.push should not have been called
    expect(mockPush).not.toHaveBeenCalled();
  });

  describe("inline validation", () => {
    let alertSpy: jest.SpyInstance;

    beforeEach(() => {
      alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});
    });

    afterEach(() => {
      alertSpy.mockRestore();
    });

    function expectFieldError(input: HTMLElement, message: RegExp) {
      expect(input).toHaveAttribute("aria-invalid", "true");
      const describedBy = input.getAttribute("aria-describedby");
      expect(describedBy).toBeTruthy();
      const messageElement = document.getElementById(describedBy as string);
      expect(messageElement).toHaveTextContent(message);
      expect(messageElement).toHaveClass("text-danger");
      expect(input).toHaveAccessibleDescription(message);
    }

    it("shows an inline error per empty field, without alert() or a request", () => {
      render(<ContactForm />);

      fireEvent.click(screen.getByTestId("contact-submit-button"));

      expectFieldError(screen.getByLabelText(/Name/i), /enter your name/i);
      expectFieldError(screen.getByLabelText(/Email/i), /enter your email/i);
      expectFieldError(screen.getByLabelText(/Phone/i), /enter a phone/i);
      expect(alertSpy).not.toHaveBeenCalled();
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("moves focus to the first invalid field", () => {
      render(<ContactForm />);

      fireEvent.change(screen.getByLabelText(/Name/i), {
        target: { value: "Test User" },
      });
      fireEvent.click(screen.getByTestId("contact-submit-button"));

      expect(screen.getByLabelText(/Email/i)).toHaveFocus();
    });

    it("flags only the field that is wrong, worded as the fix", () => {
      render(<ContactForm />);

      fireEvent.change(screen.getByLabelText(/Name/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Email/i), {
        target: { value: "dana@" },
      });
      fireEvent.change(screen.getByLabelText(/Phone/i), {
        target: { value: "123-456-7890" },
      });
      fireEvent.click(screen.getByTestId("contact-submit-button"));

      expectFieldError(
        screen.getByLabelText(/Email/i),
        /enter the full address, like/i,
      );
      expect(screen.getByLabelText(/Name/i)).not.toHaveAttribute(
        "aria-invalid",
      );
      expect(screen.getByLabelText(/Name/i)).not.toHaveAttribute(
        "aria-describedby",
      );
      expect(screen.getByLabelText(/Phone/i)).not.toHaveAttribute(
        "aria-invalid",
      );
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("clears a field’s error once it is edited", () => {
      render(<ContactForm />);

      fireEvent.click(screen.getByTestId("contact-submit-button"));
      const nameInput = screen.getByLabelText(/Name/i);
      expect(nameInput).toHaveAttribute("aria-invalid", "true");

      fireEvent.change(nameInput, { target: { value: "T" } });

      expect(nameInput).not.toHaveAttribute("aria-invalid");
      expect(screen.queryByText(/enter your name/i)).not.toBeInTheDocument();
    });
  });

  it("sits on the page ground, not in a dark box", () => {
    const { container } = render(<ContactForm />);

    expect(container.innerHTML).not.toMatch(/bg-dark/);
    expect(screen.getByLabelText(/Name/i)).toHaveClass(
      "rounded-ctl",
      "border-field",
      "bg-cell",
    );
  });

  it("announces the submission result as a status line", async () => {
    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: "123-456-7890" },
    });
    fireEvent.click(screen.getByTestId("contact-submit-button"));

    expect(await screen.findByRole("status")).toHaveTextContent(
      /Sent.*Thank you!/,
    );
  });

  it("disables the submit button while submitting", () => {
    // Mock fetch to take some time
    (global.fetch as jest.Mock).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: () => Promise.resolve({ success: true }),
            });
          }, 100);
        }),
    );

    render(<ContactForm />);

    // Fill in the form
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: "123-456-7890" },
    });

    // Submit the form
    fireEvent.click(screen.getByTestId("contact-submit-button"));

    // Check if button is disabled and shows loading text
    expect(screen.getByTestId("contact-submit-button")).toBeDisabled();
    expect(screen.getByText("Submitting…")).toBeInTheDocument();
  });

  describe("monthly brief opt-in", () => {
    const OPT_IN_COPY =
      "Send me Boximity’s monthly security brief and occasional tips and offers";

    function fillAndSubmit() {
      fireEvent.change(screen.getByLabelText(/Name/i), {
        target: { value: "Test User" },
      });
      fireEvent.change(screen.getByLabelText(/Email/i), {
        target: { value: "test@example.com" },
      });
      fireEvent.change(screen.getByLabelText(/Phone/i), {
        target: { value: "123-456-7890" },
      });
      fireEvent.click(screen.getByTestId("contact-submit-button"));
    }

    function getSentBody() {
      return JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    }

    it("offers an unticked checkbox naming what they’ll receive", () => {
      render(<ContactForm />);

      expect(
        screen.getByRole("checkbox", { name: OPT_IN_COPY }),
      ).not.toBeChecked();
    });

    it("sends wantsBrief: true once the box is ticked", async () => {
      render(<ContactForm />);
      await userEvent
        .setup()
        .click(screen.getByRole("checkbox", { name: OPT_IN_COPY }));

      fillAndSubmit();

      await waitFor(() => expect(global.fetch).toHaveBeenCalled());
      expect(getSentBody()).toEqual(
        expect.objectContaining({ wantsBrief: true }),
      );
    });

    it("sends wantsBrief: false when the box is left unticked", async () => {
      render(<ContactForm />);

      fillAndSubmit();

      await waitFor(() => expect(global.fetch).toHaveBeenCalled());
      expect(getSentBody()).toEqual(
        expect.objectContaining({ wantsBrief: false }),
      );
    });
  });
});
