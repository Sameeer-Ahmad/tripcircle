import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileField } from "@/components/ui/file-field";

const field = {
  label: "Paper",
  hint: "A PDF or a photo, up to 5 MB",
  accept: "application/pdf",
};

const chosen = {
  name: "ticket.pdf",
  note: "20 KB",
  removeLabel: "Remove this file",
};

test("gives us the file that the person chose", async () => {
  const onChoose = jest.fn();
  const ticket = new File(["ticket"], "ticket.pdf", {
    type: "application/pdf",
  });
  render(<FileField {...field} onChoose={onChoose} onRemove={jest.fn()} />);

  await userEvent.upload(screen.getByLabelText("Paper"), ticket);

  expect(onChoose).toHaveBeenCalledWith(ticket);
});

test("shows the chosen file and removes it", async () => {
  const onRemove = jest.fn();
  render(
    <FileField
      {...field}
      chosen={chosen}
      onChoose={jest.fn()}
      onRemove={onRemove}
    />,
  );

  expect(screen.getByText("ticket.pdf")).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Remove this file" }),
  );

  expect(onRemove).toHaveBeenCalled();
});

test("shows what is wrong with the file", () => {
  render(
    <FileField
      {...field}
      error="This file is empty."
      onChoose={jest.fn()}
      onRemove={jest.fn()}
    />,
  );

  expect(screen.getByText("This file is empty.")).toBeInTheDocument();
  expect(screen.getByLabelText("Paper")).toBeInvalid();
});
