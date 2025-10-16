import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarHeader,
	SidebarFooter,
	SidebarTrigger,
	useSidebar,
} from "@/components/ui/sidebar";
import {
	LayoutDashboard,
	Sprout,
	Package,
	ClipboardList,
	BarChart3,
	FileText,
	ShoppingCart,
	Truck,
	Users,
	Settings,
	Leaf,
	TestTube,
	Shield,
	AlertTriangle,
	Dna,
	ClipboardCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const menuItems = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/dashboard",
				icon: LayoutDashboard,
				roles: [
					"admin",
					"cultivation_lead",
					"qa_manager",
					"grower",
					"packaging_dispatch",
					"environmental_tech",
				],
			},
		],
	},
	{
		title: "ERP - Cultivation",
		items: [
			{
				title: "Growth Cycles",
				url: "/growth-cycles",
				icon: Sprout,
				roles: ["admin", "cultivation_lead", "grower"],
			},
			{
				title: "Batches",
				url: "/batches",
				icon: Package,
				roles: ["admin", "cultivation_lead", "grower"],
			},
			{
				title: "Strains",
				url: "/strains",
				icon: Dna,
				roles: ["admin", "cultivation_lead", "grower"],
			},
			{
				title: "Environmental",
				url: "/environmental",
				icon: TestTube,
				roles: ["admin", "cultivation_lead", "environmental_tech"],
			},
		],
	},
	{
		title: "QMS - Quality",
		items: [
			{
				title: "QMS Dashboard",
				url: "/qms",
				icon: LayoutDashboard,
				roles: ["admin", "qa_manager", "cultivation_lead"],
			},
			{
				title: "Deviations & CAPA",
				url: "/deviations",
				icon: AlertTriangle,
				roles: ["admin", "qa_manager", "cultivation_lead"],
			},
			{
				title: "Standard Operating Procedures",
				url: "/sops",
				icon: FileText,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Training & Competency",
				url: "/training",
				icon: Users,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Change Control",
				url: "/change-control",
				icon: FileText,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Audit & Inspection",
				url: "/audits",
				icon: Shield,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Risk Management",
				url: "/risk-management",
				icon: AlertTriangle,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Equipment & Calibration",
				url: "/equipment",
				icon: Settings,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Environmental Monitoring",
				url: "/environmental",
				icon: TestTube,
				roles: ["admin", "qa_manager", "environmental_tech"],
			},
			{
				title: "Batch Record Review (eBR)",
				url: "/batch-records",
				icon: ClipboardCheck,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Cleaning & Sanitation",
				url: "/cleaning",
				icon: Shield,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Complaint & Recall",
				url: "/complaints",
				icon: AlertTriangle,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Supplier Quality",
				url: "/suppliers",
				icon: ShoppingCart,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Validation & Qualification",
				url: "/validation",
				icon: ClipboardCheck,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "Hygiene & PPE",
				url: "/hygiene",
				icon: Shield,
				roles: ["admin", "qa_manager"],
			},
			{
				title: "COA Records",
				url: "/coa-records",
				icon: FileText,
				roles: ["admin", "qa_manager"],
			},
		],
	},
	{
		title: "Sales & CRM",
		items: [
			{
				title: "Clients",
				url: "/clients",
				icon: Users,
				roles: ["admin", "cultivation_lead"],
			},
			{
				title: "Dispatch",
				url: "/dispatch",
				icon: Truck,
				roles: ["admin", "packaging_dispatch"],
			},
			{
				title: "Inventory",
				url: "/inventory",
				icon: Package,
				roles: ["admin", "packaging_dispatch"],
			},
		],
	},
	{
		title: "Procurement",
		items: [
			{
				title: "Suppliers",
				url: "/suppliers",
				icon: ShoppingCart,
				roles: ["admin", "cultivation_lead"],
			},
			{
				title: "Purchase Orders",
				url: "/purchase-orders",
				icon: ShoppingCart,
				roles: ["admin", "cultivation_lead"],
			},
		],
	},
	{
		title: "Reports",
		items: [
			{
				title: "Analytics",
				url: "/analytics",
				icon: BarChart3,
				roles: ["admin", "cultivation_lead", "qa_manager"],
			},
		],
	},
	{
		title: "Administration",
		items: [
			{
				title: "User Management",
				url: "/users",
				icon: Users,
				roles: ["admin"],
			},
			{ title: "Settings", url: "/settings", icon: Settings, roles: ["admin"] },
		],
	},
];

export const AppSidebar = () => {
	const { state } = useSidebar();
	const isCollapsed = state === "collapsed";
	const location = useLocation();
	const navigate = useNavigate();
	const { profile, user, signOut, loading } = useAuth();

	const hasRole = (requiredRoles: string[]) => {
		const hasAccess = profile?.role && requiredRoles.includes(profile.role);
		return hasAccess;
	};

	const isActive = (path: string) => location.pathname === path;

	const handleSignOut = async () => {
		await signOut();
		navigate("/auth");
	};

	// Don't render sidebar content until profile is loaded
	if (loading || !profile) {
		return (
			<Sidebar className={isCollapsed ? "w-14" : "w-64"} collapsible='icon'>
				<SidebarHeader className='border-b border-sidebar-border'>
					<div className='flex items-center gap-2 px-2 py-2'>
						<div className='p-2 bg-sidebar-primary rounded-lg'>
							<Leaf className='h-6 w-6 text-sidebar-primary-foreground' />
						</div>
						{!isCollapsed && (
							<div className='flex flex-col'>
								<span className='font-semibold text-sidebar-foreground'>
									ICANNGROW
								</span>
								<span className='text-xs text-sidebar-foreground/60'>
									Cannabis ERP
								</span>
							</div>
						)}
					</div>
				</SidebarHeader>
				<SidebarContent>
					<div className='p-4 text-center text-sidebar-foreground/60'>
						Loading...
					</div>
				</SidebarContent>
			</Sidebar>
		);
	}

	return (
		<Sidebar className={isCollapsed ? "w-14" : "w-64"} collapsible='icon'>
			<SidebarHeader className='border-b border-sidebar-border'>
				<div className='flex items-center gap-2 px-2 py-2'>
					<div className='p-2 bg-sidebar-primary rounded-lg'>
						<Leaf className='h-6 w-6 text-sidebar-primary-foreground' />
					</div>
					{!isCollapsed && (
						<div className='flex flex-col'>
							<span className='font-semibold text-sidebar-foreground'>
								ICANNGROW
							</span>
							<span className='text-xs text-sidebar-foreground/60'>
								Cannabis ERP
							</span>
						</div>
					)}
				</div>
			</SidebarHeader>

			<SidebarContent>
				{menuItems.map((group) => (
					<SidebarGroup key={group.title}>
						{!isCollapsed && (
							<SidebarGroupLabel>{group.title}</SidebarGroupLabel>
						)}
						<SidebarGroupContent>
							<SidebarMenu>
								{group.items
									.filter((item) => hasRole(item.roles))
									.map((item) => (
										<SidebarMenuItem key={item.title}>
											<SidebarMenuButton
												onClick={() => navigate(item.url)}
												className={
													isActive(item.url)
														? "bg-sidebar-accent text-sidebar-accent-foreground"
														: ""
												}>
												<item.icon className='h-4 w-4' />
												{!isCollapsed && <span>{item.title}</span>}
											</SidebarMenuButton>
										</SidebarMenuItem>
									))}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				))}
			</SidebarContent>

			<SidebarFooter className='border-t border-sidebar-border'>
				<div className='p-2'>
					{!isCollapsed ? (
						<div className='flex items-center gap-3'>
							<Avatar className='h-8 w-8'>
								<AvatarFallback className='bg-sidebar-primary text-sidebar-primary-foreground text-xs'>
									{profile?.full_name
										?.split(" ")
										.map((n) => n[0])
										.join("") ||
										user?.email?.[0]?.toUpperCase() ||
										"U"}
								</AvatarFallback>
							</Avatar>
							<div className='flex-1 min-w-0'>
								<p className='text-sm font-medium text-sidebar-foreground truncate'>
									{profile?.full_name || user?.email}
								</p>
								<p className='text-xs text-sidebar-foreground/60 capitalize'>
									{profile?.role?.replace("_", " ")}
								</p>
							</div>
							<Button
								variant='ghost'
								size='sm'
								onClick={handleSignOut}
								className='text-sidebar-foreground/60 hover:text-sidebar-foreground'>
								Sign Out
							</Button>
						</div>
					) : (
						<div className='flex flex-col items-center gap-2'>
							<Avatar className='h-8 w-8'>
								<AvatarFallback className='bg-sidebar-primary text-sidebar-primary-foreground text-xs'>
									{profile?.full_name
										?.split(" ")
										.map((n) => n[0])
										.join("") ||
										user?.email?.[0]?.toUpperCase() ||
										"U"}
								</AvatarFallback>
							</Avatar>
							<Button
								variant='ghost'
								size='sm'
								onClick={handleSignOut}
								className='text-sidebar-foreground/60 hover:text-sidebar-foreground text-xs'>
								Exit
							</Button>
						</div>
					)}
				</div>
			</SidebarFooter>
		</Sidebar>
	);
};
