//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.dto;

import lombok.Generated;

public class AuthResponse {
    private String token;
    private String message;

    @Generated
    public String getToken() {
        return this.token;
    }

    @Generated
    public String getMessage() {
        return this.message;
    }

    @Generated
    public void setToken(final String token) {
        this.token = token;
    }

    @Generated
    public void setMessage(final String message) {
        this.message = message;
    }

    @Generated
    public boolean equals(final Object o) {
        if (o == this) {
            return true;
        } else if (!(o instanceof AuthResponse)) {
            return false;
        } else {
            AuthResponse other = (AuthResponse)o;
            if (!other.canEqual(this)) {
                return false;
            } else {
                Object this$token = this.getToken();
                Object other$token = other.getToken();
                if (this$token == null) {
                    if (other$token != null) {
                        return false;
                    }
                } else if (!this$token.equals(other$token)) {
                    return false;
                }

                Object this$message = this.getMessage();
                Object other$message = other.getMessage();
                if (this$message == null) {
                    if (other$message != null) {
                        return false;
                    }
                } else if (!this$message.equals(other$message)) {
                    return false;
                }

                return true;
            }
        }
    }

    @Generated
    protected boolean canEqual(final Object other) {
        return other instanceof AuthResponse;
    }

    @Generated
    public int hashCode() {
        int PRIME = 59;
        int result = 1;
        Object $token = this.getToken();
        result = result * 59 + ($token == null ? 43 : $token.hashCode());
        Object $message = this.getMessage();
        result = result * 59 + ($message == null ? 43 : $message.hashCode());
        return result;
    }

    @Generated
    public String toString() {
        String var10000 = this.getToken();
        return "AuthResponse(token=" + var10000 + ", message=" + this.getMessage() + ")";
    }

    @Generated
    public AuthResponse(final String token, final String message) {
        this.token = token;
        this.message = message;
    }
}