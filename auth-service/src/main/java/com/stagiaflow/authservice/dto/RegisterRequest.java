// ✅ RegisterRequest.java
package com.stagiaflow.authservice.dto;

import com.stagiaflow.authservice.entity.Role;
import lombok.Data;

@Data
public class RegisterRequest {

    private String lastName;
    private String firstName;
    private String email;
    private String password;
    private Role role; //

}
