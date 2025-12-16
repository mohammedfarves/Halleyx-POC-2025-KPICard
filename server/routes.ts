import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, insertCustomerSchema, insertDashboardLayoutSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Customers API
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const data = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(data);
      res.json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create customer" });
      }
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.updateCustomer(req.params.id, req.body);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: "Failed to update customer" });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    try {
      await storage.deleteCustomer(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete customer" });
    }
  });

  // Orders API
  app.get("/api/orders", async (req, res) => {
    try {
      const dateFilter = req.query.dateFilter as string | undefined;
      const orders = await storage.getOrders(dateFilter);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const data = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(data);
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create order" });
      }
    }
  });

  app.put("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.updateOrder(req.params.id, req.body);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  app.delete("/api/orders/:id", async (req, res) => {
    try {
      await storage.deleteOrder(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete order" });
    }
  });

  // Orders Aggregation API for widgets
  app.get("/api/orders/stats", async (req, res) => {
    try {
      const dateFilter = req.query.dateFilter as string | undefined;
      const orders = await storage.getOrders(dateFilter);
      
      const stats = {
        totalOrders: orders.length,
        totalRevenue: orders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0),
        averageOrderValue: orders.length > 0 
          ? orders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0) / orders.length 
          : 0,
        totalQuantity: orders.reduce((sum, o) => sum + o.quantity, 0),
        ordersByStatus: orders.reduce((acc, o) => {
          acc[o.status] = (acc[o.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        ordersByProduct: orders.reduce((acc, o) => {
          acc[o.product] = (acc[o.product] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        revenueByProduct: orders.reduce((acc, o) => {
          acc[o.product] = (acc[o.product] || 0) + parseFloat(o.totalAmount);
          return acc;
        }, {} as Record<string, number>),
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order stats" });
    }
  });

  // Dashboard API
  app.get("/api/dashboard/load", async (req, res) => {
    try {
      const layout = await storage.getDashboardLayout();
      res.json(layout || { layout: [], name: "Default Dashboard" });
    } catch (error) {
      res.status(500).json({ error: "Failed to load dashboard" });
    }
  });

  app.post("/api/dashboard/save", async (req, res) => {
    try {
      const data = insertDashboardLayoutSchema.parse(req.body);
      const layout = await storage.saveDashboardLayout(data);
      res.json(layout);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save dashboard" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
