import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";


import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchOrders,
  fetchCustomers,
  createOrder,
  updateOrder,
  deleteOrder,
  createCustomer,
} from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Upload, Download } from "lucide-react";
import type { Order, Customer } from "@shared/schema";
import dayjs from "dayjs";

const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function Orders() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);

  /* ===================== FORMS ===================== */

  const [orderForm, setOrderForm] = useState({
    customerId: "",
    customerName: "",
    product: "",
    quantity: 1,
    unitPrice: 0,
    status: "pending",
    createdBy: "Admin",
  });

  const [customerForm, setCustomerForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  /* ===================== DATA ===================== */

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
  });

  /* ===================== MUTATIONS ===================== */

  const createOrderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      closeOrderModal();
      toast({ title: "Order created successfully" });
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Order> }) =>
      updateOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      closeOrderModal();
      toast({ title: "Order updated successfully" });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setDeleteOrderId(null);
      toast({ title: "Order deleted successfully" });
    },
  });

  const createCustomerMutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: (customer: Customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setIsCustomerModalOpen(false);

      setOrderForm((prev) => ({
        ...prev,
        customerId: customer.id,
        customerName: customer.name,
      }));

      setCustomerForm({ name: "", email: "", phone: "", address: "" });
      toast({ title: "Customer created successfully" });
    },
  });

  /* ===================== HELPERS ===================== */

  const resetOrderForm = () => {
    setOrderForm({
      customerId: "",
      customerName: "",
      product: "",
      quantity: 1,
      unitPrice: 0,
      status: "pending",
      createdBy: "Admin",
    });
    setEditingOrder(null);
  };

  const closeOrderModal = () => {
    setIsOrderModalOpen(false);
    resetOrderForm();
  };

  const handleCustomerSelect = (id: string) => {
    const customer = customers.find((c) => c.id === id);
    if (!customer) return;

    setOrderForm((prev) => ({
      ...prev,
      customerId: customer.id,
      customerName: customer.name,
    }));
  };

  const handleSubmitOrder = () => {
    const totalAmount = (
      orderForm.quantity * orderForm.unitPrice
    ).toFixed(2);

    const payload = {
      ...orderForm,
      unitPrice: orderForm.unitPrice.toString(),
      totalAmount,
    };

    editingOrder
      ? updateOrderMutation.mutate({ id: editingOrder.id, data: payload })
      : createOrderMutation.mutate(payload as any);
  };

  const handleEditOrder = (order: Order) => {
    setEditingOrder(order);
    setOrderForm({
      customerId: order.customerId,
      customerName: order.customerName,
      product: order.product,
      quantity: order.quantity,
      unitPrice: parseFloat(order.unitPrice),
      status: order.status,
      createdBy: order.createdBy,
    });
    setIsOrderModalOpen(true);
  };

  /* ===================== CSV ===================== */

  const handleImportCSV = async (file: File) => {
  const text = await file.text();
  const rows = text.split("\n").map(r => r.trim()).filter(Boolean);

  const headers = rows[0].split(",").map(h => h.trim());

  try {
    for (const row of rows.slice(1)) {
      const values = row.split(",");
      const obj: any = {};

      headers.forEach((h, i) => {
        obj[h] = values[i]?.trim();
      });

      // 🔴 REQUIRED FIXES
      if (!obj.customerName || !obj.product) {
        throw new Error("Missing required fields in CSV");
      }

      // 🔹 Find customerId using customerName
      const customer = customers.find(
        (c) => c.name === obj.customerName
      );

      if (!customer) {
        throw new Error(`Customer not found: ${obj.customerName}`);
      }

      const payload = {
        customerId: customer.id,
        customerName: customer.name,
        product: obj.product,
        quantity: Number(obj.quantity),
        unitPrice: obj.unitPrice,
        status: obj.status || "pending",
        createdBy: obj.createdBy || "Admin",
        totalAmount: (
          Number(obj.quantity) * Number(obj.unitPrice)
        ).toFixed(2),
      };

      await createOrder(payload);
    }

    queryClient.invalidateQueries({ queryKey: ["orders"] });
    toast({ title: "CSV imported successfully ✅" });
  } catch (err: any) {
    toast({
      title: "CSV import failed ❌",
      description: err.message,
      variant: "destructive",
    });
  }
};

  const exportCSV = () => {
    if (!orders.length) return;

    const headers = [
      "customerName",
      "product",
      "quantity",
      "unitPrice",
      "totalAmount",
      "status",
      "createdBy",
    ];

    const csv = [
      headers.join(","),
      ...orders.map((o: any) =>
        [
          o.customerName,
          o.product,
          o.quantity,
          o.unitPrice,
          o.totalAmount,
          o.status,
          o.createdBy,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "orders.csv";
    link.click();
  };

  /* ===================== UI ===================== */

  return (
    <div className="p-6">
      {/* HEADER */}
      {/* HEADER */}
<div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center sm:justify-between">
  <div className="flex items-center gap-3">
    {/* 🔙 Back to Dashboard */}
    <Link href="/">
      <Button variant="ghost" size="icon">
        <ArrowLeft className="w-5 h-5" />
      </Button>
    </Link>

    <h1 className="text-2xl font-bold">Customer Orders</h1>
  </div>

  <div className="flex flex-col gap-2 sm:flex-row">

          <Button variant="outline" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-1" /> Export CSV
          </Button>

          <Button variant="outline" asChild>
            <label className="cursor-pointer">
              <Upload className="w-4 h-4 mr-1" /> Import CSV
              <input
                type="file"
                accept=".csv"
                hidden
                onChange={(e) =>
                  e.target.files && handleImportCSV(e.target.files[0])
                }
              />
            </label>
          </Button>

          <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" /> Create Order
              </Button>
            </DialogTrigger>

            {/* ORDER MODAL */}
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingOrder ? "Edit Order" : "Create Order"}
                </DialogTitle>
              </DialogHeader>

              {/* CUSTOMER */}
              <Label>Customer *</Label>
              <div className="flex gap-2">
                <Select
                  value={orderForm.customerId}
                  onValueChange={handleCustomerSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  variant="outline"
                  onClick={() => setIsCustomerModalOpen(true)}
                >
                  <Plus />
                </Button>
              </div>

              {/* PRODUCT */}
              <Label className="mt-3">Product *</Label>
              <Input
                value={orderForm.product}
                onChange={(e) =>
                  setOrderForm({ ...orderForm, product: e.target.value })
                }
              />

              {/* QTY & PRICE */}
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label>Quantity *</Label>
                  <Input
                    type="number"
                    min={1}
                    value={orderForm.quantity}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        quantity: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <Label>Unit Price *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={orderForm.unitPrice}
                    onChange={(e) =>
                      setOrderForm({
                        ...orderForm,
                        unitPrice: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              {/* STATUS */}
              <Label className="mt-3">Status *</Label>
              <Select
                value={orderForm.status}
                onValueChange={(v) =>
                  setOrderForm({ ...orderForm, status: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* CREATED BY */}
              <Label className="mt-3">Created By *</Label>
              <Input
                value={orderForm.createdBy}
                onChange={(e) =>
                  setOrderForm({
                    ...orderForm,
                    createdBy: e.target.value,
                  })
                }
              />

              <DialogFooter className="mt-4">
                <Button variant="outline" onClick={closeOrderModal}>
                  Cancel
                </Button>
                <Button onClick={handleSubmitOrder}>
                  {editingOrder ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell>{o.customerName}</TableCell>
                <TableCell>{o.product}</TableCell>
                <TableCell>{o.quantity}</TableCell>
                <TableCell>${o.totalAmount}</TableCell>
                <TableCell>{o.status}</TableCell>
                <TableCell>
                  {dayjs(o.createdAt).format("DD MMM YYYY")}
                </TableCell>
                <TableCell className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleEditOrder(o)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setDeleteOrderId(o.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* CREATE CUSTOMER MODAL */}
      <Dialog
        open={isCustomerModalOpen}
        onOpenChange={setIsCustomerModalOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Customer</DialogTitle>
          </DialogHeader>

          <Label>Name *</Label>
          <Input
            value={customerForm.name}
            onChange={(e) =>
              setCustomerForm({ ...customerForm, name: e.target.value })
            }
          />

          <Label>Email *</Label>
          <Input
            type="email"
            value={customerForm.email}
            onChange={(e) =>
              setCustomerForm({ ...customerForm, email: e.target.value })
            }
          />

          <Label>Phone</Label>
          <Input
            value={customerForm.phone}
            onChange={(e) =>
              setCustomerForm({ ...customerForm, phone: e.target.value })
            }
          />

          <Label>Address</Label>
          <Input
            value={customerForm.address}
            onChange={(e) =>
              setCustomerForm({ ...customerForm, address: e.target.value })
            }
          />

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsCustomerModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => createCustomerMutation.mutate(customerForm)}
              disabled={!customerForm.name || !customerForm.email}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRM */}
      <AlertDialog
        open={!!deleteOrderId}
        onOpenChange={() => setDeleteOrderId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Order</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteOrderId && deleteOrderMutation.mutate(deleteOrderId)
              }
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
