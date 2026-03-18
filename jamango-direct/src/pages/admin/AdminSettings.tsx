import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Settings, ShieldCheck, CreditCard, Save } from "lucide-react";
import { motion } from "framer-motion";
import client from "@/api/client";

const AdminSettings = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    
    const [settings, setSettings] = useState({
        isCodActive: false,
        codMaxAmount: 5000,
        requireAuthForCod: false,
    });

    useEffect(() => {
        const fetchSettings = async () => {
            setLoading(true);
            try {
                const res = await client.get("/settings");
                if (res.data) {
                    setSettings({
                        isCodActive: res.data.isCodActive,
                        codMaxAmount: res.data.codMaxAmount,
                        requireAuthForCod: res.data.requireAuthForCod,
                    });
                }
            } catch (error) {
                toast.error("Failed to load settings");
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await client.put("/settings", settings);
            toast.success("Settings updated successfully");
            setSettings({
                isCodActive: res.data.isCodActive,
                codMaxAmount: res.data.codMaxAmount,
                requireAuthForCod: res.data.requireAuthForCod,
            });
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update settings");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-charcoal/60">Loading settings...</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-display font-bold text-charcoal flex items-center gap-3">
                        <Settings className="h-8 w-8 text-[hsl(44,90%,45%)]" />
                        System Settings
                    </h1>
                    <p className="text-muted-foreground mt-1">Configure global platform options and security controls</p>
                </div>
                <Button onClick={handleSave} disabled={saving} className="bg-[hsl(44,90%,45%)] hover:bg-[hsl(44,90%,40%)] text-white shadow-md">
                    {saving ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
                </Button>
            </div>

            <div className="grid gap-6">
                {/* Payment & COD Settings Panel */}
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                    <div className="bg-stone-50 border-b border-stone-100 p-6 flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold text-charcoal flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-gray-500" /> Payment & Checkout
                            </h2>
                            <p className="text-sm text-charcoal/60 mt-1">Manage Cash on Delivery behavior safely</p>
                        </div>
                    </div>
                    
                    <div className="p-6 space-y-8">
                        <div className="flex items-start justify-between">
                            <div className="space-y-1 max-w-[70%]">
                                <h3 className="font-semibold text-charcoal">Enable Cash on Delivery (COD)</h3>
                                <p className="text-sm text-charcoal/60">
                                    When active, checkout will allow users to place orders without immediate payment. If disabled, COD option is entirely hidden.
                                </p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch 
                                    checked={settings.isCodActive} 
                                    onCheckedChange={(val) => setSettings(s => ({...s, isCodActive: val}))} 
                                />
                                <span className={`text-sm font-bold uppercase ${settings.isCodActive ? "text-green-600" : "text-stone-400"}`}>
                                    {settings.isCodActive ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>

                        {settings.isCodActive && (
                            <div className="pl-6 border-l-2 border-[hsl(44,90%,45%)] space-y-6 pt-2">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1 w-1/2">
                                        <h3 className="font-semibold text-charcoal text-sm">Require Login for COD</h3>
                                        <p className="text-xs text-charcoal/60">
                                            Prevent guest users from using COD to reduce spam orders.
                                        </p>
                                    </div>
                                    <Switch 
                                        checked={settings.requireAuthForCod} 
                                        onCheckedChange={(val) => setSettings(s => ({...s, requireAuthForCod: val}))} 
                                        className="scale-90"
                                    />
                                </div>
                                <div className="space-y-2 w-full md:w-1/2">
                                    <Label className="text-sm font-semibold text-charcoal">Max Allowed COD Amount (₹)</Label>
                                    <Input 
                                        type="number"
                                        min={0}
                                        value={settings.codMaxAmount} 
                                        onChange={(e) => setSettings(s => ({...s, codMaxAmount: Number(e.target.value)}))} 
                                        className="h-10"
                                    />
                                    <p className="text-xs text-charcoal/50">Orders exceeding this amount will automatically require prepaid checkout.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminSettings;
