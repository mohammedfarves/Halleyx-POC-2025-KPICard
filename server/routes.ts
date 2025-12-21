import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertCustomerSchema,
  insertOrderSchema,
  insertDashboardLayoutSchema,
} from "@shared/schema";
import { z } from "zod";

const logError = (label: string, error: unknown) => {
  console.error(
    label,
    error instanceof Error ? error.message : String(error)
  );
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  /* ===================== CUSTOMERS ===================== */

  app.get("/api/customers", async (_req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      logError("🔥 GET CUSTOMERS ERROR:", error);
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const data = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(data);
      res.json(customer);
    } catch (error) {
      logError("🔥 CREATE CUSTOMER ERROR:", error);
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
      logError("🔥 UPDATE CUSTOMER ERROR:", error);
      res.status(500).json({ error: "Failed to update customer" });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    try {
      await storage.deleteCustomer(req.params.id);
      res.json({ success: true });
    } catch (error) {
      logError("🔥 DELETE CUSTOMER ERROR:", error);
      res.status(500).json({ error: "Failed to delete customer" });
    }
  });

  /* ===================== ORDERS ===================== */

  app.get("/api/orders", async (req, res) => {
    try {
      const dateFilter = req.query.dateFilter as string | undefined;
      const orders = await storage.getOrders(dateFilter);
      res.json(orders);
    } catch (error) {
      logError("🔥 GET ORDERS ERROR:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // GET stats for dashboard/cards
  app.get("/api/orders/stats", async (req, res) => {
    try {
      const dateFilter = req.query.dateFilter as string | undefined;
      const orders = await storage.getOrders(dateFilter);

      const stats = {
        totalOrders: orders.length,
        totalRevenue: orders.reduce((sum, o) => sum + Number(o.totalAmount), 0),
        averageOrderValue: orders.length > 0
          ? orders.reduce((sum, o) => sum + Number(o.totalAmount), 0) / orders.length
          : 0,
        totalQuantity: orders.reduce((sum, o) => sum + o.quantity, 0),
        ordersByStatus: orders.reduce((acc, o) => {
          acc[o.status] = (acc[o.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
      };

      res.json(stats);
    } catch (error) {
      logError("🔥 ORDER STATS ERROR:", error);
      res.status(500).json({ error: "Failed to fetch order stats" });
    }
  });

  // GET single order
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) return res.status(404).json({ error: "Order not found" });
      res.json(order);
    } catch (error) {
      logError("🔥 GET ORDER ERROR:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // CREATE order (POST)
  app.post("/api/orders", async (req, res) => {
    try {
      const data = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(data);
      res.status(201).json(order);
    } catch (error) {
      logError("🔥 CREATE ORDER ERROR:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create order" });
      }
    }
  });

  // UPDATE order (PUT)
  app.put("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.updateOrder(req.params.id, req.body);
      if (!order) return res.status(404).json({ error: "Order not found" });
      res.json(order);
    } catch (error) {
      logError("🔥 UPDATE ORDER ERROR:", error);
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  // DELETE order (DELETE)
  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const success = await storage.deleteOrder(req.params.id);
      if (!success) return res.status(404).json({ error: "Order not found" });
      res.json({ success: true });
    } catch (error) {
      logError("🔥 DELETE ORDER ERROR:", error);
      res.status(500).json({ error: "Failed to delete order" });
    }
  });

  /* ===================== DASHBOARD ===================== */

  app.get("/api/dashboard/load", async (_req, res) => {
    try {
      const layout = await storage.getDashboardLayout();
      res.json(layout || { layout: [], name: "Default Dashboard" });
    } catch (error) {
      logError("🔥 LOAD DASHBOARD ERROR:", error);
      res.status(500).json({ error: "Failed to load dashboard" });
    }
  });

  app.post("/api/dashboard/save", async (req, res) => {
    try {
      const data = insertDashboardLayoutSchema.parse(req.body);
      const layout = await storage.saveDashboardLayout(data);
      res.json(layout);
    } catch (error) {
      logError("🔥 SAVE DASHBOARD ERROR:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save dashboard" });
      }
    }
  });

  /* ===================== UTILS ===================== */

  app.get("/api/ping", (_req, res) => {
    res.json({ status: "active", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
